import { type Request, type RequestHandler, type Response, Router } from 'express';
import { TokenExpiredError } from 'jsonwebtoken';
import { recordAuditEvent } from '../audit/auditLog';
import { prisma } from '../db/prisma';
import { asyncHandler } from '../http/asyncHandler';
import { authRateLimit, refreshRateLimit } from '../http/rateLimit';
import {
  CLEARED_LOGIN_THROTTLE,
  isAccountLocked,
  minutesUntilUnlock,
  registerFailedLogin,
  type LoginThrottleState,
} from './loginThrottle';
import { startEmailVerification } from './accountRoutes';
import { requireAuth } from './middleware';
import { hashPassword, verifyPassword } from './password';
import { validatePassword } from './passwordPolicy';
import {
  clearRefreshTokenCookie,
  getRefreshTokenFromRequest,
  setRefreshTokenCookie,
} from './refreshCookie';
import { refreshTokenStore, type RefreshTokenStore } from './refreshTokenStore';
import { ACCESS_TOKEN_EXPIRES_IN_SECONDS, issueSession } from './session';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from './tokens';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Verifying against a throwaway hash keeps "unknown email" as slow as "wrong password",
// so response timing does not reveal which emails have accounts.
const TIMING_EQUALISER_HASH = '$2b$12$ufMrQ.05pspZ3IVEUGNUSuvuCHTmqHMOfvKho75ealTOymbnjv.iC';

export type AuthRouterOptions = {
  authRateLimit?: RequestHandler;
  refreshRateLimit?: RequestHandler;
  refreshTokenStore?: RefreshTokenStore;
  now?: () => Date;
};

type SafeUser = { id: string; name: string; email: string; emailVerified: boolean };

function sendError(res: Response, status: number, code: string, message: string): Response {
  return res.status(status).json({ error: { code, message } });
}

async function sendAuthSuccess(
  res: Response,
  user: SafeUser,
  tokenStore: RefreshTokenStore,
  statusCode = 200,
): Promise<Response> {
  const session = await issueSession(res, user.id, tokenStore);
  return res.status(statusCode).json({ user, ...session });
}

function readCredentials(req: Request): { email: string; password: string } {
  const body = (req.body ?? {}) as Record<string, unknown>;
  return {
    email: typeof body.email === 'string' ? body.email.trim().toLowerCase() : '',
    password: typeof body.password === 'string' ? body.password : '',
  };
}

function isUniqueConstraintError(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002';
}

function createRegisterHandler(tokenStore: RefreshTokenStore): RequestHandler {
  return asyncHandler(async (req, res) => {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const { email, password } = readCredentials(req);

    if (!name || name.length > 120) {
      return sendError(res, 400, 'VALIDATION_ERROR', 'Name is required (up to 120 characters)');
    }
    if (!EMAIL_PATTERN.test(email) || email.length > 254) {
      return sendError(res, 400, 'VALIDATION_ERROR', 'Enter a valid email address');
    }
    const passwordProblem = validatePassword(password, email);
    if (passwordProblem) return sendError(res, 400, 'WEAK_PASSWORD', passwordProblem);

    try {
      const user = await prisma.user.create({
        data: { name, email, passwordHash: await hashPassword(password) },
        select: { id: true, name: true, email: true },
      });
      await recordAuditEvent({ action: 'auth.register', userId: user.id, req });
      await startEmailVerification(user);
      return sendAuthSuccess(res, { ...user, emailVerified: false }, tokenStore, 201);
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        return sendError(res, 409, 'EMAIL_TAKEN', 'An account with this email already exists');
      }
      throw error;
    }
  });
}

type LoginCandidate = Omit<SafeUser, 'emailVerified'> &
  LoginThrottleState & { passwordHash: string; emailVerifiedAt: Date | null };

function sendLocked(res: Response, state: LoginThrottleState, now: Date): Response {
  const minutes = minutesUntilUnlock(state, now);
  return sendError(
    res,
    429,
    'ACCOUNT_LOCKED',
    `Too many failed sign-in attempts. Try again in ${minutes} minute${minutes === 1 ? '' : 's'} or reset your password.`,
  );
}

async function handleFailedPassword(
  req: Request,
  res: Response,
  user: LoginCandidate,
  now: Date,
): Promise<Response> {
  const next = registerFailedLogin(user, now);
  await prisma.user.update({ where: { id: user.id }, data: next });
  const locked = isAccountLocked(next, now);
  await recordAuditEvent({
    action: locked ? 'auth.login.locked' : 'auth.login.failure',
    userId: user.id,
    req,
  });
  return locked ? sendLocked(res, next, now) : invalidCredentials(res);
}

function invalidCredentials(res: Response): Response {
  return sendError(res, 401, 'INVALID_CREDENTIALS', 'Invalid email or password');
}

function createLoginHandler(tokenStore: RefreshTokenStore, now: () => Date): RequestHandler {
  return asyncHandler(async (req, res) => {
    const { email, password } = readCredentials(req);
    if (!EMAIL_PATTERN.test(email) || !password) {
      return sendError(res, 400, 'VALIDATION_ERROR', 'Enter your email and password');
    }

    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        name: true,
        email: true,
        passwordHash: true,
        failedLoginCount: true,
        lockedUntil: true,
        emailVerifiedAt: true,
      },
    });
    const currentTime = now();

    if (!user) {
      await verifyPassword(password, TIMING_EQUALISER_HASH);
      await recordAuditEvent({
        action: 'auth.login.failure',
        req,
        metadata: { reason: 'unknown' },
      });
      return invalidCredentials(res);
    }
    if (isAccountLocked(user, currentTime)) return sendLocked(res, user, currentTime);
    if (!(await verifyPassword(password, user.passwordHash))) {
      return handleFailedPassword(req, res, user, currentTime);
    }

    if (user.failedLoginCount > 0 || user.lockedUntil) {
      await prisma.user.update({ where: { id: user.id }, data: CLEARED_LOGIN_THROTTLE });
    }
    await recordAuditEvent({ action: 'auth.login.success', userId: user.id, req });
    return sendAuthSuccess(res, toSafeUser(user), tokenStore);
  });
}

function toSafeUser(user: Omit<SafeUser, 'emailVerified'> & { emailVerifiedAt: Date | null }) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    emailVerified: user.emailVerifiedAt !== null,
  };
}

const meHandler = asyncHandler(async (req, res) => {
  const user = req.userId
    ? await prisma.user.findUnique({
        where: { id: req.userId },
        select: { id: true, name: true, email: true, emailVerifiedAt: true },
      })
    : null;

  if (!user) return sendError(res, 401, 'UNAUTHENTICATED', 'Authenticated user not found');
  return res.json({ user: toSafeUser(user) });
});

async function rotateSession(
  req: Request,
  res: Response,
  tokenStore: RefreshTokenStore,
  refreshToken: string,
): Promise<Response> {
  const payload = verifyRefreshToken(refreshToken);
  const nextRefreshToken = signRefreshToken(payload.sub);
  const rotation = await tokenStore.rotateRefreshToken(
    payload.sub,
    refreshToken,
    nextRefreshToken,
    verifyRefreshToken(nextRefreshToken),
  );

  if (rotation === 'superseded') {
    // Another tab just refreshed; its new cookie is already in the browser, so retrying works.
    return sendError(res, 409, 'REFRESH_RACE', 'Session was refreshed in another tab. Retry.');
  }
  if (rotation !== 'rotated') {
    clearRefreshTokenCookie(res);
    if (rotation === 'reused') {
      await recordAuditEvent({ action: 'auth.refresh.reuse_detected', userId: payload.sub, req });
    }
    return sendError(res, 401, 'UNAUTHENTICATED', 'Your session has ended. Please sign in again.');
  }

  setRefreshTokenCookie(res, nextRefreshToken);
  return res.json({
    accessToken: signAccessToken(payload.sub),
    expiresIn: ACCESS_TOKEN_EXPIRES_IN_SECONDS,
  });
}

function createRefreshHandler(tokenStore: RefreshTokenStore): RequestHandler {
  return asyncHandler(async (req, res) => {
    const refreshToken = getRefreshTokenFromRequest(req);
    if (!refreshToken) return sendError(res, 401, 'UNAUTHENTICATED', 'Missing refresh token');

    try {
      return await rotateSession(req, res, tokenStore, refreshToken);
    } catch (error) {
      clearRefreshTokenCookie(res);
      if (error instanceof TokenExpiredError) {
        return sendError(res, 401, 'TOKEN_EXPIRED', 'Refresh token has expired');
      }
      return sendError(res, 401, 'UNAUTHENTICATED', 'Invalid refresh token');
    }
  });
}

function readTokenSubject(refreshToken: string): string | null {
  try {
    return verifyRefreshToken(refreshToken).sub;
  } catch {
    // An expired or forged token still gets revoked and cleared; it just has no audit owner.
    return null;
  }
}

function createLogoutHandler(tokenStore: RefreshTokenStore): RequestHandler {
  return asyncHandler(async (req, res) => {
    const refreshToken = getRefreshTokenFromRequest(req);

    if (refreshToken) {
      await tokenStore.revokeRefreshToken(refreshToken);
      await recordAuditEvent({
        action: 'auth.logout',
        userId: readTokenSubject(refreshToken),
        req,
      });
    }

    clearRefreshTokenCookie(res);
    return res.status(204).send();
  });
}

export function createAuthRouter(options: AuthRouterOptions = {}): Router {
  const router = Router();
  const authLimiter = options.authRateLimit ?? authRateLimit;
  const tokenStore = options.refreshTokenStore ?? refreshTokenStore;
  const now = options.now ?? (() => new Date());

  router.post('/register', authLimiter, createRegisterHandler(tokenStore));
  router.post('/login', authLimiter, createLoginHandler(tokenStore, now));
  router.get('/me', requireAuth, meHandler);
  router.post(
    '/refresh',
    options.refreshRateLimit ?? refreshRateLimit,
    createRefreshHandler(tokenStore),
  );
  router.post('/logout', createLogoutHandler(tokenStore));

  return router;
}

export const authRouter = createAuthRouter();
