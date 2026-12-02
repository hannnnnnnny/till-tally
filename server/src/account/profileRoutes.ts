import { type Request, type RequestHandler, type Response, Router } from 'express';
import { recordAuditEvent } from '../audit/auditLog';
import {
  sendEmailChangeConfirmation,
  sendEmailChangeNotice,
  sendPasswordChangedEmail,
} from '../auth/accountEmails';
import { requireAuth } from '../auth/middleware';
import { hashPassword, verifyPassword } from '../auth/password';
import { validatePassword } from '../auth/passwordPolicy';
import { clearRefreshTokenCookie } from '../auth/refreshCookie';
import { refreshTokenStore, type RefreshTokenStore } from '../auth/refreshTokenStore';
import { issueSession } from '../auth/session';
import { consumeUserToken, issueUserToken } from '../auth/userTokens';
import { prisma } from '../db/prisma';
import { asyncHandler } from '../http/asyncHandler';
import { deleteAccount, exportPersonalData } from './accountLifecycle';
import { authRateLimit } from '../http/rateLimit';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PROFILE_SELECT = {
  id: true,
  name: true,
  email: true,
  emailVerifiedAt: true,
  pendingEmail: true,
  passwordHash: true,
  createdAt: true,
} as const;

export type ProfileRouterOptions = {
  sensitiveRateLimit?: RequestHandler;
  refreshTokenStore?: RefreshTokenStore;
};

function isUniqueConstraintError(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002';
}

function sendError(res: Response, status: number, code: string, message: string): Response {
  return res.status(status).json({ error: { code, message } });
}

async function loadUser(req: Request) {
  return req.userId
    ? prisma.user.findUnique({ where: { id: req.userId }, select: PROFILE_SELECT })
    : null;
}

type LoadedUser = NonNullable<Awaited<ReturnType<typeof loadUser>>>;

function toProfile(user: LoadedUser) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    emailVerified: user.emailVerifiedAt !== null,
    pendingEmail: user.pendingEmail,
    createdAt: user.createdAt.toISOString(),
  };
}

// Wraps handlers that need the signed-in user, answering 401 if the account disappeared.
function withUser(handler: (req: Request, res: Response, user: LoadedUser) => Promise<unknown>) {
  return asyncHandler(async (req, res) => {
    const user = await loadUser(req);
    if (!user) return sendError(res, 401, 'UNAUTHENTICATED', 'Please sign in again');
    return handler(req, res, user);
  });
}

async function checkCurrentPassword(req: Request, res: Response, user: LoadedUser) {
  const currentPassword =
    typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
  if (await verifyPassword(currentPassword, user.passwordHash)) return true;
  sendError(res, 400, 'WRONG_PASSWORD', 'Your current password is not correct');
  return false;
}

const getProfile = withUser(async (_req, res, user) => res.json({ profile: toProfile(user) }));

const updateProfile = withUser(async (req, res, user) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  if (!name || name.length > 120) {
    return sendError(res, 400, 'VALIDATION_ERROR', 'Name is required (up to 120 characters)');
  }

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { name },
    select: PROFILE_SELECT,
  });
  await recordAuditEvent({ action: 'account.profile.updated', userId: user.id, req });
  return res.json({ profile: toProfile(updated) });
});

const requestEmailChange = withUser(async (req, res, user) => {
  const newEmail =
    typeof req.body?.newEmail === 'string' ? req.body.newEmail.trim().toLowerCase() : '';
  if (!EMAIL_PATTERN.test(newEmail) || newEmail.length > 254) {
    return sendError(res, 400, 'VALIDATION_ERROR', 'Enter a valid email address');
  }
  if (newEmail === user.email)
    return sendError(res, 400, 'VALIDATION_ERROR', 'That is already your email');
  if (!(await checkCurrentPassword(req, res, user))) return undefined;
  if (await prisma.user.findUnique({ where: { email: newEmail }, select: { id: true } })) {
    return sendError(res, 409, 'EMAIL_TAKEN', 'Another account already uses that email');
  }

  await prisma.user.update({ where: { id: user.id }, data: { pendingEmail: newEmail } });
  const token = await issueUserToken(user.id, 'EMAIL_CHANGE');
  await sendEmailChangeConfirmation(user, newEmail, token);
  await sendEmailChangeNotice(user, newEmail);
  await recordAuditEvent({ action: 'account.email.change_requested', userId: user.id, req });
  return res.status(202).json({ pendingEmail: newEmail });
});

const confirmEmailChange = asyncHandler(async (req, res) => {
  const userId = await consumeUserToken(req.body?.token, 'EMAIL_CHANGE');
  const user = userId
    ? await prisma.user.findUnique({ where: { id: userId }, select: { pendingEmail: true } })
    : null;
  if (!userId || !user?.pendingEmail) {
    return sendError(
      res,
      400,
      'INVALID_TOKEN',
      'This link is invalid or has expired. Please request a new one.',
    );
  }

  try {
    await prisma.user.update({
      where: { id: userId },
      data: { email: user.pendingEmail, pendingEmail: null, emailVerifiedAt: new Date() },
    });
  } catch (error) {
    // The address may have been taken by another account after the change was requested.
    if (!isUniqueConstraintError(error)) throw error;
    return sendError(res, 409, 'EMAIL_TAKEN', 'Another account already uses that email');
  }
  await recordAuditEvent({ action: 'account.email.changed', userId, req });
  return res.json({ email: user.pendingEmail });
});

function changePassword(tokenStore: RefreshTokenStore): RequestHandler {
  return withUser(async (req, res, user) => {
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    if (!(await checkCurrentPassword(req, res, user))) return undefined;
    const problem = validatePassword(newPassword, user.email);
    if (problem) return sendError(res, 400, 'WEAK_PASSWORD', problem);

    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: await hashPassword(newPassword) },
    });
    // Every other device is signed out; this one continues with a fresh session.
    await tokenStore.revokeAllForUser(user.id);
    const session = await issueSession(res, user.id, tokenStore);
    await recordAuditEvent({ action: 'account.password.changed', userId: user.id, req });
    await sendPasswordChangedEmail(user);
    return res.json(session);
  });
}

function revokeAllSessions(tokenStore: RefreshTokenStore): RequestHandler {
  return withUser(async (req, res, user) => {
    await tokenStore.revokeAllForUser(user.id);
    clearRefreshTokenCookie(res);
    await recordAuditEvent({ action: 'account.sessions.revoked', userId: user.id, req });
    return res.status(204).send();
  });
}

export function createProfileRouter(options: ProfileRouterOptions = {}): Router {
  const router = Router();
  const sensitive = options.sensitiveRateLimit ?? authRateLimit;
  const tokenStore = options.refreshTokenStore ?? refreshTokenStore;

  router.post('/email/confirm', sensitive, confirmEmailChange);
  router.use(requireAuth);
  router.get('/', getProfile);
  router.patch('/', updateProfile);
  router.post('/email', sensitive, requestEmailChange);
  router.post('/password', sensitive, changePassword(tokenStore));
  router.post('/sessions/revoke-all', revokeAllSessions(tokenStore));
  router.get('/export', exportPersonalData);
  router.post('/delete', sensitive, deleteAccount);

  return router;
}

export const profileRouter = createProfileRouter();
