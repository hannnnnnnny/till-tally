import { Role } from '@prisma/client';
import { type Request, type RequestHandler, type Response, Router } from 'express';
import { recordAuditEvent } from '../audit/auditLog';
import { sendInviteEmail } from '../auth/accountEmails';
import { requireAuth } from '../auth/middleware';
import { generateRawUserToken, hashUserToken } from '../auth/userTokens';
import { prisma } from '../db/prisma';
import { asyncHandler } from '../http/asyncHandler';
import { createRateLimiter } from '../http/rateLimit';
import { loadRouteMembership, type RouteMembership } from './membershipLookup';
import { can, outranks } from './permissions';

export const INVITE_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INVITABLE_ROLES = new Set<Role>([Role.ADMIN, Role.ANALYST, Role.VIEWER]);
export const ROLE_LABELS: Record<Role, string> = {
  OWNER: 'Owner',
  ADMIN: 'an Admin',
  ANALYST: 'an Analyst',
  VIEWER: 'a Viewer',
};

const inviteRateLimit = createRateLimiter({
  code: 'INVITE_RATE_LIMITED',
  max: 30,
  message: 'Too many invitations. Please wait a few minutes and try again.',
  windowMs: 15 * 60 * 1000,
});

function sendError(res: Response, status: number, code: string, message: string): Response {
  return res.status(status).json({ error: { code, message } });
}

type MemberHandler = (req: Request, res: Response, membership: RouteMembership) => Promise<unknown>;

// Resolves the caller's membership of :id; non-members get 404 so workspaces cannot be probed.
export function withMembership(handler: MemberHandler): RequestHandler {
  return asyncHandler(async (req, res) => {
    const membership = await loadRouteMembership(req);
    if (!membership) return sendError(res, 404, 'NOT_FOUND', 'Business not found');
    return handler(req, res, membership);
  });
}

const listMembers = withMembership(async (_req, res, membership) => {
  const businessId = membership.business.id;
  const [members, invites] = await Promise.all([
    prisma.businessMember.findMany({
      where: { businessId },
      orderBy: { createdAt: 'asc' },
      select: {
        role: true,
        createdAt: true,
        user: { select: { id: true, name: true, email: true } },
      },
    }),
    can(membership.role, 'members.manage')
      ? prisma.businessInvite.findMany({
          where: { businessId, acceptedAt: null, revokedAt: null, expiresAt: { gt: new Date() } },
          orderBy: { createdAt: 'desc' },
          select: { id: true, email: true, role: true, expiresAt: true, createdAt: true },
        })
      : Promise.resolve([]),
  ]);

  return res.json({
    members: members.map((m) => ({ ...m.user, role: m.role, joinedAt: m.createdAt })),
    invites,
  });
});

function validateInvite(req: Request, membership: RouteMembership): string | null {
  const role = req.body?.role as Role;
  if (!can(membership.role, 'members.manage')) return 'Only admins and the owner can invite people';
  if (!membership.user.emailVerifiedAt) return 'Verify your own email before inviting others';
  if (!INVITABLE_ROLES.has(role)) return 'Choose Admin, Analyst or Viewer';
  if (!outranks(membership.role, role)) return 'You can only invite people to a role below yours';
  return null;
}

const createInvite = withMembership(async (req, res, membership) => {
  const problem = validateInvite(req, membership);
  if (problem) return sendError(res, 403, 'FORBIDDEN', problem);
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  if (!EMAIL_PATTERN.test(email) || email.length > 254) {
    return sendError(res, 400, 'VALIDATION_ERROR', 'Enter a valid email address');
  }

  const businessId = membership.business.id;
  const existing = await prisma.businessMember.findFirst({
    where: { businessId, user: { email } },
  });
  if (existing) return sendError(res, 409, 'ALREADY_MEMBER', 'That person is already a member');

  const token = generateRawUserToken();
  const role = req.body.role as Role;
  const invite = await prisma.$transaction(async (tx) => {
    // A new invitation to the same address replaces any earlier pending one.
    await tx.businessInvite.updateMany({
      where: { businessId, email, acceptedAt: null, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return tx.businessInvite.create({
      data: {
        businessId,
        email,
        role,
        tokenHash: hashUserToken(token),
        invitedById: membership.user.id,
        expiresAt: new Date(Date.now() + INVITE_TTL_MS),
      },
      select: { id: true, email: true, role: true, expiresAt: true, createdAt: true },
    });
  });

  await sendInviteEmail(
    email,
    {
      inviterName: membership.user.name,
      businessName: membership.business.name,
      roleLabel: ROLE_LABELS[role],
    },
    token,
  );
  await recordAuditEvent({
    action: 'member.invited',
    userId: membership.user.id,
    businessId,
    req,
    metadata: { role },
  });
  return res.status(201).json({ invite });
});

const revokeInvite = withMembership(async (req, res, membership) => {
  if (!can(membership.role, 'members.manage')) {
    return sendError(res, 403, 'FORBIDDEN', 'Only admins and the owner can manage invitations');
  }
  const revoked = await prisma.businessInvite.updateMany({
    where: {
      id: req.params.inviteId,
      businessId: membership.business.id,
      acceptedAt: null,
      revokedAt: null,
    },
    data: { revokedAt: new Date() },
  });
  if (revoked.count === 0) return sendError(res, 404, 'NOT_FOUND', 'Invitation not found');

  await recordAuditEvent({
    action: 'member.invite_revoked',
    userId: membership.user.id,
    businessId: membership.business.id,
    req,
  });
  return res.status(204).send();
});

export const memberRouter = Router();
memberRouter.get('/:id/members', requireAuth, listMembers);
memberRouter.post('/:id/invites', requireAuth, inviteRateLimit, createInvite);
memberRouter.delete('/:id/invites/:inviteId', requireAuth, revokeInvite);
