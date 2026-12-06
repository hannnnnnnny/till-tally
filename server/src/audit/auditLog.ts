import { type Prisma } from '@prisma/client';
import { type Request } from 'express';
import { prisma } from '../db/prisma';
import { logger } from '../observability/logger';

export type AuditAction =
  | 'auth.register'
  | 'auth.login.success'
  | 'auth.login.failure'
  | 'auth.login.locked'
  | 'auth.logout'
  | 'auth.refresh.reuse_detected'
  | 'auth.email.verified'
  | 'auth.password.reset_requested'
  | 'auth.password.reset'
  | 'account.profile.updated'
  | 'account.email.change_requested'
  | 'account.email.changed'
  | 'account.password.changed'
  | 'account.sessions.revoked'
  | 'account.exported'
  | 'account.deleted'
  | 'business.exported'
  | 'business.deleted'
  | 'member.invited'
  | 'member.invite_revoked'
  | 'member.joined'
  | 'member.role_changed'
  | 'member.removed'
  | 'member.left'
  | 'business.ownership_transferred'
  | 'business.sample_data_loaded'
  | 'business.settings_updated'
  | 'integration.shopify_connected'
  | 'integration.shopify_disconnected'
  | 'integration.shopify_sync_started';

export type AuditEventInput = {
  action: AuditAction;
  userId?: string | null;
  businessId?: string | null;
  req?: Request;
  // Never put secrets here: metadata is stored as plain JSON.
  metadata?: Prisma.InputJsonValue;
};

type AuditStore = {
  auditEvent: { create(args: { data: Prisma.AuditEventUncheckedCreateInput }): Promise<unknown> };
};

export function buildAuditEventData(input: AuditEventInput): Prisma.AuditEventUncheckedCreateInput {
  return {
    action: input.action,
    userId: input.userId ?? null,
    businessId: input.businessId ?? null,
    ipAddress: input.req?.ip?.slice(0, 64) ?? null,
    userAgent: input.req?.get('user-agent')?.slice(0, 256) ?? null,
    metadata: input.metadata,
  };
}

// Best effort: a failed audit write is logged but never blocks the user's request.
export async function recordAuditEvent(
  input: AuditEventInput,
  store: AuditStore = prisma,
): Promise<void> {
  try {
    await store.auditEvent.create({ data: buildAuditEventData(input) });
  } catch (error) {
    logger.warn({ err: error, action: input.action }, 'Failed to record audit event');
  }
}
