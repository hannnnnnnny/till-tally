import { Role } from '@prisma/client';
import { type Request, type Response, Router } from 'express';
import { recordAuditEvent } from '../audit/auditLog';
import { requireAuth } from '../auth/middleware';
import { prisma } from '../db/prisma';
import { buildWorkspaceExport, exportFileName } from '../exports/workspaceExport';
import { asyncHandler } from '../http/asyncHandler';
import { createRateLimiter } from '../http/rateLimit';

const exportRateLimit = createRateLimiter({
  code: 'EXPORT_RATE_LIMITED',
  max: 10,
  message: 'Too many exports. Please wait a few minutes and try again.',
  windowMs: 15 * 60 * 1000,
});

function sendError(res: Response, status: number, code: string, message: string): Response {
  return res.status(status).json({ error: { code, message } });
}

async function loadMembership(req: Request) {
  if (!req.userId) return null;
  return prisma.businessMember.findUnique({
    where: { businessId_userId: { businessId: req.params.id ?? '', userId: req.userId } },
    select: { role: true, business: { select: { id: true, name: true } } },
  });
}

const exportWorkspace = asyncHandler(async (req, res) => {
  const membership = await loadMembership(req);
  if (!membership) return sendError(res, 404, 'NOT_FOUND', 'Business not found');
  if (membership.role !== Role.OWNER && membership.role !== Role.ADMIN) {
    return sendError(res, 403, 'FORBIDDEN', 'Only owners and admins can export workspace data');
  }

  const { id, name } = membership.business;
  const zip = await buildWorkspaceExport(id, name);
  await recordAuditEvent({ action: 'business.exported', userId: req.userId, businessId: id, req });

  res.setHeader('Content-Type', 'application/zip');
  res.setHeader('Content-Disposition', `attachment; filename="${exportFileName(name)}"`);
  return res.send(Buffer.from(zip));
});

const deleteWorkspace = asyncHandler(async (req, res) => {
  const membership = await loadMembership(req);
  if (!membership) return sendError(res, 404, 'NOT_FOUND', 'Business not found');
  if (membership.role !== Role.OWNER) {
    return sendError(res, 403, 'FORBIDDEN', 'Only the owner can delete this workspace');
  }

  const confirmName = typeof req.body?.confirmName === 'string' ? req.body.confirmName.trim() : '';
  if (confirmName !== membership.business.name) {
    return sendError(
      res,
      400,
      'CONFIRMATION_MISMATCH',
      'Type the workspace name exactly to confirm',
    );
  }

  // Cascades remove members, products, orders, imports, reports and saved analysis.
  await prisma.business.delete({ where: { id: membership.business.id } });
  await recordAuditEvent({
    action: 'business.deleted',
    userId: req.userId,
    businessId: membership.business.id,
    req,
    metadata: { name: membership.business.name },
  });
  return res.status(204).send();
});

export const businessLifecycleRouter = Router();
businessLifecycleRouter.get('/:id/export', requireAuth, exportRateLimit, exportWorkspace);
businessLifecycleRouter.delete('/:id', requireAuth, deleteWorkspace);
