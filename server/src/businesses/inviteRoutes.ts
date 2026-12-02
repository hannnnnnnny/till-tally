import { type Request, type Response, Router } from 'express';
import { recordAuditEvent } from '../audit/auditLog';
import { requireAuth } from '../auth/middleware';
import { hashUserToken, isWellFormedUserToken } from '../auth/userTokens';
import { prisma } from '../db/prisma';
import { asyncHandler } from '../http/asyncHandler';
import { accountEmailRateLimit } from '../http/rateLimit';
import { ROLE_LABELS } from './memberRoutes';

type InviteStatus = 'valid' | 'expired' | 'revoked' | 'accepted';

function sendError(res: Response, status: number, code: string, message: string): Response {
  return res.status(status).json({ error: { code, message } });
}

async function findInvite(token: unknown) {
  if (!isWellFormedUserToken(token)) return null;
  return prisma.businessInvite.findUnique({
    where: { tokenHash: hashUserToken(token) },
    include: {
      business: { select: { id: true, name: true } },
      invitedBy: { select: { name: true } },
    },
  });
}

type FoundInvite = NonNullable<Awaited<ReturnType<typeof findInvite>>>;

function statusOf(invite: FoundInvite, now = new Date()): InviteStatus {
  if (invite.acceptedAt) return 'accepted';
  if (invite.revokedAt) return 'revoked';
  return invite.expiresAt <= now ? 'expired' : 'valid';
}

// Token travels in the body, never the URL, so it does not end up in access logs.
const previewInvite = asyncHandler(async (req, res) => {
  const invite = await findInvite(req.body?.token);
  if (!invite) return sendError(res, 404, 'INVITE_NOT_FOUND', 'This invitation link is not valid');

  return res.json({
    businessName: invite.business.name,
    inviterName: invite.invitedBy.name,
    email: invite.email,
    role: invite.role,
    roleLabel: ROLE_LABELS[invite.role],
    status: statusOf(invite),
  });
});

const STATUS_MESSAGES: Record<Exclude<InviteStatus, 'valid'>, string> = {
  expired: 'This invitation has expired. Ask for a new one.',
  revoked: 'This invitation was cancelled. Ask for a new one.',
  accepted: 'This invitation has already been used.',
};

async function joinBusiness(req: Request, invite: FoundInvite, userId: string): Promise<void> {
  await prisma.$transaction([
    prisma.businessMember.upsert({
      where: { businessId_userId: { businessId: invite.businessId, userId } },
      update: {},
      create: { businessId: invite.businessId, userId, role: invite.role },
    }),
    prisma.businessInvite.update({ where: { id: invite.id }, data: { acceptedAt: new Date() } }),
    // Opening the emailed link proves control of the address.
    prisma.user.updateMany({
      where: { id: userId, emailVerifiedAt: null },
      data: { emailVerifiedAt: new Date() },
    }),
  ]);
  await recordAuditEvent({ action: 'member.joined', userId, businessId: invite.businessId, req });
}

const acceptInvite = asyncHandler(async (req, res) => {
  const invite = await findInvite(req.body?.token);
  if (!invite) return sendError(res, 404, 'INVITE_NOT_FOUND', 'This invitation link is not valid');
  const status = statusOf(invite);
  if (status !== 'valid') return sendError(res, 410, 'INVITE_UNAVAILABLE', STATUS_MESSAGES[status]);

  const user = await prisma.user.findUnique({
    where: { id: req.userId ?? '' },
    select: { id: true, email: true },
  });
  if (!user) return sendError(res, 401, 'UNAUTHENTICATED', 'Please sign in again');
  if (user.email !== invite.email) {
    return sendError(
      res,
      403,
      'INVITE_EMAIL_MISMATCH',
      `This invitation is for ${invite.email}. Sign in with that email to accept it.`,
    );
  }

  await joinBusiness(req, invite, user.id);
  return res.json({ businessId: invite.business.id, businessName: invite.business.name });
});

export const inviteRouter = Router();
inviteRouter.post('/preview', accountEmailRateLimit, previewInvite);
inviteRouter.post('/accept', accountEmailRateLimit, requireAuth, acceptInvite);
