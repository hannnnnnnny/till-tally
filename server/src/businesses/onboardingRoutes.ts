import { Router } from 'express';
import { recordAuditEvent } from '../audit/auditLog';
import { requireAuth } from '../auth/middleware';
import { prisma } from '../db/prisma';
import { loadDemoData } from '../db/demoLoader';
import { createRateLimiter } from '../http/rateLimit';
import { withMembership } from './memberRoutes';
import { can } from './permissions';

const sampleDataRateLimit = createRateLimiter({
  code: 'SAMPLE_DATA_RATE_LIMITED',
  max: 5,
  message: 'Please wait a few minutes before loading sample data again.',
  windowMs: 15 * 60 * 1000,
});

async function workspaceHasData(businessId: string): Promise<boolean> {
  const [products, orders] = await Promise.all([
    prisma.product.count({ where: { businessId } }),
    prisma.order.count({ where: { businessId } }),
  ]);
  return products + orders > 0;
}

const getOnboarding = withMembership(async (_req, res, membership) => {
  const businessId = membership.business.id;
  const [hasData, memberCount, pendingInvites] = await Promise.all([
    workspaceHasData(businessId),
    prisma.businessMember.count({ where: { businessId } }),
    prisma.businessInvite.count({
      where: { businessId, acceptedAt: null, revokedAt: null, expiresAt: { gt: new Date() } },
    }),
  ]);

  return res.json({
    emailVerified: membership.user.emailVerifiedAt !== null,
    hasData,
    hasTeam: memberCount > 1 || pendingInvites > 0,
    canImport: can(membership.role, 'data.import'),
    canInvite: can(membership.role, 'members.manage'),
  });
});

// Lets a new owner explore TillTally with realistic data before importing their own.
const loadSampleData = withMembership(async (req, res, membership) => {
  const businessId = membership.business.id;
  if (!can(membership.role, 'data.import')) {
    return res
      .status(403)
      .json({ error: { code: 'FORBIDDEN', message: 'Only admins and the owner can add data' } });
  }
  if (await workspaceHasData(businessId)) {
    return res.status(409).json({
      error: {
        code: 'WORKSPACE_NOT_EMPTY',
        message: 'Sample data can only be added to an empty workspace',
      },
    });
  }

  const loaded = await loadDemoData(prisma, businessId);
  await recordAuditEvent({
    action: 'business.sample_data_loaded',
    userId: membership.user.id,
    businessId,
    req,
  });
  return res.status(201).json(loaded);
});

export const onboardingRouter = Router();
onboardingRouter.get('/:id/onboarding', requireAuth, getOnboarding);
onboardingRouter.post('/:id/sample-data', requireAuth, sampleDataRateLimit, loadSampleData);
