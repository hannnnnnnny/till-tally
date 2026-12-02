import { type Response, Router } from 'express';
import { recordAuditEvent } from '../../audit/auditLog';
import { requireAuth } from '../../auth/middleware';
import { withMembership } from '../../businesses/memberRoutes';
import { can } from '../../businesses/permissions';
import { prisma } from '../../db/prisma';
import { createRateLimiter } from '../../http/rateLimit';
import { logger } from '../../observability/logger';
import { getSecretBox } from '../../security/secretBox';
import { ShopifyApiError, verifyShopifyCredentials } from './shopifyClient';
import { acquireSyncLock, performShopifySync, SYNC_LOCK_TTL_MS } from './shopifySync';
import { normalizeShopDomain, validateAdminToken } from './shopifyCredentials';

const connectRateLimit = createRateLimiter({
  code: 'SHOPIFY_CONNECT_RATE_LIMITED',
  max: 10,
  message: 'Too many connection attempts. Please wait a few minutes and try again.',
  windowMs: 15 * 60 * 1000,
});

const syncRateLimit = createRateLimiter({
  code: 'SHOPIFY_SYNC_RATE_LIMITED',
  max: 20,
  message: 'Too many sync requests. Please wait a few minutes and try again.',
  windowMs: 15 * 60 * 1000,
});

// Never select accessTokenSealed here: this shape is what the API returns.
const PUBLIC_FIELDS = {
  shopDomain: true,
  shopName: true,
  shopCurrency: true,
  scopes: true,
  createdAt: true,
  connectedBy: { select: { name: true } },
  syncStartedAt: true,
  lastSyncedAt: true,
  lastSyncStatus: true,
  lastSyncError: true,
} as const;

type PublicConnection = {
  shopDomain: string;
  shopName: string;
  shopCurrency: string;
  scopes: string[];
  createdAt: Date;
  connectedBy: { name: string } | null;
  syncStartedAt: Date | null;
  lastSyncedAt: Date | null;
  lastSyncStatus: 'SUCCEEDED' | 'FAILED' | null;
  lastSyncError: string | null;
};

function present(connection: PublicConnection | null) {
  if (!connection) return null;
  const { createdAt, connectedBy, syncStartedAt, ...rest } = connection;
  const syncing = Boolean(syncStartedAt && Date.now() - syncStartedAt.getTime() < SYNC_LOCK_TTL_MS);
  return { ...rest, connectedAt: createdAt, connectedBy: connectedBy?.name ?? null, syncing };
}

function sendError(res: Response, status: number, code: string, message: string, field?: string) {
  const details = field ? [{ field, message }] : undefined;
  return res.status(status).json({ error: { code, message, details } });
}

function sendShopifyError(res: Response, error: ShopifyApiError) {
  const upstream = error.code === 'SHOPIFY_UNAVAILABLE' || error.code === 'SHOPIFY_RATE_LIMITED';
  return sendError(res, upstream ? 502 : 422, error.code, error.message);
}

const getConnection = withMembership(async (_req, res, membership) => {
  const connection = await prisma.shopifyConnection.findUnique({
    where: { businessId: membership.business.id },
    select: PUBLIC_FIELDS,
  });
  return res.json({
    connection: present(connection),
    canManage: can(membership.role, 'data.import'),
  });
});

const connect = withMembership(async (req, res, membership) => {
  if (!can(membership.role, 'data.import')) {
    return sendError(res, 403, 'FORBIDDEN', 'Only admins and the owner can connect Shopify');
  }
  const body = (req.body ?? {}) as Record<string, unknown>;
  const domain = normalizeShopDomain(body.shopDomain);
  if (!domain.ok) return sendError(res, 400, 'VALIDATION_ERROR', domain.message, domain.field);
  const token = validateAdminToken(body.accessToken);
  if (!token.ok) return sendError(res, 400, 'VALIDATION_ERROR', token.message, token.field);

  let shop;
  try {
    shop = await verifyShopifyCredentials(domain.value, token.value);
  } catch (error) {
    if (error instanceof ShopifyApiError) return sendShopifyError(res, error);
    throw error;
  }

  const businessId = membership.business.id;
  const data = {
    shopDomain: domain.value,
    shopName: shop.shopName.slice(0, 255),
    shopCurrency: shop.currency.slice(0, 3),
    scopes: shop.scopes,
    accessTokenSealed: getSecretBox().seal(token.value),
    connectedById: membership.user.id,
    // A (re)connected store starts from a full order history on its next sync.
    ordersSyncedThrough: null,
    lastSyncStatus: null,
    lastSyncError: null,
  };
  const connection = await prisma.shopifyConnection.upsert({
    where: { businessId },
    create: { businessId, ...data },
    update: data,
    select: PUBLIC_FIELDS,
  });
  await recordAuditEvent({
    action: 'integration.shopify_connected',
    userId: membership.user.id,
    businessId,
    req,
    metadata: { shopDomain: domain.value },
  });
  return res.json({ connection: present(connection), canManage: true });
});

const disconnect = withMembership(async (req, res, membership) => {
  if (!can(membership.role, 'data.import')) {
    return sendError(res, 403, 'FORBIDDEN', 'Only admins and the owner can disconnect Shopify');
  }
  const businessId = membership.business.id;
  // Deleting the row removes the sealed token immediately; imported data stays in the workspace.
  const { count } = await prisma.shopifyConnection.deleteMany({ where: { businessId } });
  if (count > 0) {
    await recordAuditEvent({
      action: 'integration.shopify_disconnected',
      userId: membership.user.id,
      businessId,
      req,
    });
  }
  return res.status(204).end();
});

const startSync = withMembership(async (req, res, membership) => {
  if (!can(membership.role, 'data.import')) {
    return sendError(res, 403, 'FORBIDDEN', 'Only admins and the owner can sync Shopify');
  }
  const businessId = membership.business.id;
  const connected = await prisma.shopifyConnection.count({ where: { businessId } });
  if (!connected) return sendError(res, 404, 'SHOPIFY_NOT_CONNECTED', 'Connect Shopify first');

  const startedAt = new Date();
  if (!(await acquireSyncLock(businessId, startedAt))) {
    return sendError(res, 409, 'SYNC_IN_PROGRESS', 'A Shopify sync is already running');
  }
  await recordAuditEvent({
    action: 'integration.shopify_sync_started',
    userId: membership.user.id,
    businessId,
    req,
  });
  // Large stores take minutes, so the sync runs after the response; the client polls GET.
  void performShopifySync(businessId, startedAt).catch((error: unknown) => {
    logger.error({ err: error, businessId }, 'Shopify sync could not record its result');
  });
  return res.status(202).json({ status: 'started' });
});

export const shopifyConnectionRouter = Router();
const PATH = '/:id/integrations/shopify';
shopifyConnectionRouter.get(PATH, requireAuth, getConnection);
shopifyConnectionRouter.put(PATH, requireAuth, connectRateLimit, connect);
shopifyConnectionRouter.delete(PATH, requireAuth, disconnect);
shopifyConnectionRouter.post(`${PATH}/sync`, requireAuth, syncRateLimit, startSync);
