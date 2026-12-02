import { type RequestHandler, type Response } from 'express';
import { recordAuditEvent } from '../audit/auditLog';
import { sendAccountDeletedEmail } from '../auth/accountEmails';
import { verifyPassword } from '../auth/password';
import { clearRefreshTokenCookie } from '../auth/refreshCookie';
import { prisma } from '../db/prisma';
import { asyncHandler } from '../http/asyncHandler';

const SECURITY_EVENT_LIMIT = 200;

function sendError(res: Response, status: number, code: string, message: string): Response {
  return res.status(status).json({ error: { code, message } });
}

async function collectPersonalData(userId: string) {
  return prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: {
      name: true,
      email: true,
      emailVerifiedAt: true,
      createdAt: true,
      memberships: {
        select: { role: true, createdAt: true, business: { select: { name: true } } },
      },
      savedReports: {
        select: {
          name: true,
          createdAt: true,
          business: { select: { name: true } },
          versions: { select: { version: true, plan: true, createdAt: true } },
        },
      },
      auditEvents: {
        orderBy: { createdAt: 'desc' },
        take: SECURITY_EVENT_LIMIT,
        select: { action: true, ipAddress: true, userAgent: true, createdAt: true },
      },
    },
  });
}

// Personal data (not business data, which workspace owners export separately) as JSON.
export const exportPersonalData = asyncHandler(async (req, res) => {
  if (!req.userId) return sendError(res, 401, 'UNAUTHENTICATED', 'Please sign in again');
  const data = await collectPersonalData(req.userId);
  await recordAuditEvent({ action: 'account.exported', userId: req.userId, req });

  res.setHeader('Content-Disposition', 'attachment; filename="tilltally-my-data.json"');
  return res.json({ exportedAt: new Date().toISOString(), ...data });
});

async function findBlockingWorkspaces(userId: string): Promise<string[]> {
  const owned = await prisma.business.findMany({
    where: { ownerId: userId },
    select: { name: true, _count: { select: { members: true } } },
  });
  return owned.filter((business) => business._count.members > 1).map((business) => business.name);
}

export const deleteAccount: RequestHandler = asyncHandler(async (req, res) => {
  const user = req.userId
    ? await prisma.user.findUnique({
        where: { id: req.userId },
        select: { id: true, name: true, email: true, passwordHash: true },
      })
    : null;
  if (!user) return sendError(res, 401, 'UNAUTHENTICATED', 'Please sign in again');

  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (req.body?.confirm !== 'DELETE') {
    return sendError(res, 400, 'CONFIRMATION_MISMATCH', 'Type DELETE to confirm');
  }
  if (!(await verifyPassword(password, user.passwordHash))) {
    return sendError(res, 400, 'WRONG_PASSWORD', 'Your password is not correct');
  }

  const blocking = await findBlockingWorkspaces(user.id);
  if (blocking.length > 0) {
    return sendError(
      res,
      409,
      'OWNS_SHARED_WORKSPACES',
      `Transfer ownership or delete these workspaces first: ${blocking.join(', ')}`,
    );
  }

  await prisma.$transaction([
    prisma.business.deleteMany({ where: { ownerId: user.id } }),
    prisma.user.delete({ where: { id: user.id } }),
  ]);
  // No personal data in the trail: the user row is gone and the event is anonymous.
  await recordAuditEvent({ action: 'account.deleted', req });
  await sendAccountDeletedEmail(user);
  clearRefreshTokenCookie(res);
  return res.status(204).send();
});
