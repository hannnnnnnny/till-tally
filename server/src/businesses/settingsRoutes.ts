import { Router } from 'express';
import { recordAuditEvent } from '../audit/auditLog';
import { requireAuth } from '../auth/middleware';
import { prisma } from '../db/prisma';
import { withMembership } from './memberRoutes';
import { can } from './permissions';
import { parseWorkspaceSettings } from './workspaceSettings';

// Admins and the owner can rename the workspace and set its currency and time zone.
const updateSettings = withMembership(async (req, res, membership) => {
  if (!can(membership.role, 'members.manage')) {
    return res.status(403).json({
      error: {
        code: 'FORBIDDEN',
        message: 'Only admins and the owner can change workspace settings',
      },
    });
  }
  const parsed = parseWorkspaceSettings((req.body ?? {}) as Record<string, unknown>);
  if (!parsed.ok) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: parsed.message,
        details: [{ field: parsed.field, message: parsed.message }],
      },
    });
  }

  const business = await prisma.business.update({
    where: { id: membership.business.id },
    data: parsed.value,
    select: { id: true, name: true, industry: true, city: true, currency: true, timezone: true },
  });
  await recordAuditEvent({
    action: 'business.settings_updated',
    userId: membership.user.id,
    businessId: business.id,
    req,
    metadata: { fields: Object.keys(parsed.value) },
  });
  return res.json({ ...business, role: membership.role });
});

export const settingsRouter = Router();
settingsRouter.patch('/:id', requireAuth, updateSettings);
