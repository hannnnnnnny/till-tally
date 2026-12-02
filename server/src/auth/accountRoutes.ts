import { type RequestHandler, type Response, Router } from 'express';
import { recordAuditEvent } from '../audit/auditLog';
import { prisma } from '../db/prisma';
import { asyncHandler } from '../http/asyncHandler';
import { accountEmailRateLimit } from '../http/rateLimit';
import {
  sendPasswordChangedEmail,
  sendPasswordResetEmail,
  sendVerificationEmail,
} from './accountEmails';
import { CLEARED_LOGIN_THROTTLE } from './loginThrottle';
import { requireAuth } from './middleware';
import { hashPassword } from './password';
import { validatePassword } from './passwordPolicy';
import { refreshTokenStore, type RefreshTokenStore } from './refreshTokenStore';
import { consumeUserToken, issuedWithin, issueUserToken, peekUserToken } from './userTokens';

const RESEND_COOLDOWN_MS = 60 * 1000;
const RESET_COOLDOWN_MS = 2 * 60 * 1000;
const INVALID_LINK_MESSAGE = 'This link is invalid or has expired. Please request a new one.';
const RESET_REQUESTED_MESSAGE =
  'If an account exists for that email, we have sent a link to reset the password.';

export type AccountRouterOptions = {
  rateLimit?: RequestHandler;
  refreshTokenStore?: RefreshTokenStore;
};

function sendError(res: Response, status: number, code: string, message: string): Response {
  return res.status(status).json({ error: { code, message } });
}

export async function startEmailVerification(user: {
  id: string;
  name: string;
  email: string;
}): Promise<void> {
  const token = await issueUserToken(user.id, 'EMAIL_VERIFICATION');
  await sendVerificationEmail(user, token);
}

const verifyEmailHandler = asyncHandler(async (req, res) => {
  const userId = await consumeUserToken(req.body?.token, 'EMAIL_VERIFICATION');
  if (!userId) return sendError(res, 400, 'INVALID_TOKEN', INVALID_LINK_MESSAGE);

  await prisma.user.update({ where: { id: userId }, data: { emailVerifiedAt: new Date() } });
  await recordAuditEvent({ action: 'auth.email.verified', userId, req });
  return res.json({ verified: true });
});

const resendVerificationHandler = asyncHandler(async (req, res) => {
  const user = req.userId
    ? await prisma.user.findUnique({
        where: { id: req.userId },
        select: { id: true, name: true, email: true, emailVerifiedAt: true },
      })
    : null;

  if (!user) return sendError(res, 401, 'UNAUTHENTICATED', 'Please sign in again');
  if (user.emailVerifiedAt) return res.json({ alreadyVerified: true });
  if (await issuedWithin(user.id, 'EMAIL_VERIFICATION', RESEND_COOLDOWN_MS)) {
    return sendError(
      res,
      429,
      'RESEND_TOO_SOON',
      'Please wait a minute before requesting another email.',
    );
  }

  await startEmailVerification(user);
  return res.status(202).json({ sent: true });
});

const forgotPasswordHandler = asyncHandler(async (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const user = email
    ? await prisma.user.findUnique({
        where: { email },
        select: { id: true, name: true, email: true },
      })
    : null;

  // Same response whether or not the account exists, so this cannot be used to probe emails.
  if (user && !(await issuedWithin(user.id, 'PASSWORD_RESET', RESET_COOLDOWN_MS))) {
    await sendPasswordResetEmail(user, await issueUserToken(user.id, 'PASSWORD_RESET'));
    await recordAuditEvent({ action: 'auth.password.reset_requested', userId: user.id, req });
  }
  return res.status(202).json({ message: RESET_REQUESTED_MESSAGE });
});

function createResetPasswordHandler(tokenStore: RefreshTokenStore): RequestHandler {
  return asyncHandler(async (req, res) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const ownerId = await peekUserToken(req.body?.token, 'PASSWORD_RESET');
    if (!ownerId) return sendError(res, 400, 'INVALID_TOKEN', INVALID_LINK_MESSAGE);

    const user = await prisma.user.findUniqueOrThrow({
      where: { id: ownerId },
      select: { id: true, name: true, email: true },
    });
    const problem = validatePassword(password, user.email);
    if (problem) return sendError(res, 400, 'WEAK_PASSWORD', problem);
    if ((await consumeUserToken(req.body?.token, 'PASSWORD_RESET')) !== user.id) {
      return sendError(res, 400, 'INVALID_TOKEN', INVALID_LINK_MESSAGE);
    }

    await prisma.user.update({
      where: { id: user.id },
      // Proving control of the inbox also proves the email address.
      data: {
        passwordHash: await hashPassword(password),
        emailVerifiedAt: new Date(),
        ...CLEARED_LOGIN_THROTTLE,
      },
    });
    await tokenStore.revokeAllForUser(user.id);
    await recordAuditEvent({ action: 'auth.password.reset', userId: user.id, req });
    await sendPasswordChangedEmail(user);
    return res.json({ reset: true });
  });
}

export function createAccountRouter(options: AccountRouterOptions = {}): Router {
  const router = Router();
  const limiter = options.rateLimit ?? accountEmailRateLimit;
  const tokenStore = options.refreshTokenStore ?? refreshTokenStore;

  router.post('/verify-email', limiter, verifyEmailHandler);
  router.post('/verify-email/resend', limiter, requireAuth, resendVerificationHandler);
  router.post('/password/forgot', limiter, forgotPasswordHandler);
  router.post('/password/reset', limiter, createResetPasswordHandler(tokenStore));

  return router;
}

export const accountRouter = createAccountRouter();
