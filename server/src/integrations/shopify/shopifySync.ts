import { ImportStatus, ImportType, ShopifySyncStatus } from '@prisma/client';
import { prisma } from '../../db/prisma';
import { type CsvIssue } from '../../imports/csvValidation';
import { logger } from '../../observability/logger';
import { getSecretBox } from '../../security/secretBox';
import { ShopifyApiError, shopifyGraphql } from './shopifyClient';
import { decideOrder, mapVariant, TRUNCATION_NOTE } from './shopifyMapping';
import { saveOrders, saveProducts, ShopifySyncDataError } from './shopifyPersistence';
import {
  ORDERS_QUERY,
  ordersSearch,
  type OrdersPage,
  VARIANTS_QUERY,
  type VariantsPage,
} from './shopifyQueries';

export const SYNC_LOCK_TTL_MS = 30 * 60 * 1000;
// Orders edited while a sync is running are picked up again next time.
const ORDER_OVERLAP_MS = 5 * 60 * 1000;
const RETRY_DELAYS_MS = [2_000, 5_000, 10_000];

export type SyncDeps = { sleep: (ms: number) => Promise<void> };
const defaultDeps: SyncDeps = { sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)) };

type SyncContext = {
  businessId: string;
  shopDomain: string;
  token: string;
  timeZone: string;
  ordersSince: Date | null;
  deps: SyncDeps;
};

export type SyncResult =
  | { status: 'succeeded'; products: number; orders: number; removedOrders: number }
  | { status: 'failed'; message: string };

// Atomic: only one sync per workspace, and a crashed sync stops blocking after the TTL.
export async function acquireSyncLock(businessId: string, now = new Date()): Promise<boolean> {
  const staleBefore = new Date(now.getTime() - SYNC_LOCK_TTL_MS);
  const { count } = await prisma.shopifyConnection.updateMany({
    where: { businessId, OR: [{ syncStartedAt: null }, { syncStartedAt: { lt: staleBefore } }] },
    data: { syncStartedAt: now },
  });
  return count === 1;
}

async function withRetry<T>(deps: SyncDeps, request: () => Promise<T>): Promise<T> {
  for (let attempt = 0; ; attempt += 1) {
    try {
      return await request();
    } catch (error) {
      const transient =
        error instanceof ShopifyApiError &&
        (error.code === 'SHOPIFY_RATE_LIMITED' || error.code === 'SHOPIFY_UNAVAILABLE');
      const delay = RETRY_DELAYS_MS[attempt];
      if (!transient || delay === undefined) throw error;
      await deps.sleep(delay);
    }
  }
}

async function forEachPage<
  P extends { pageInfo: { hasNextPage: boolean; endCursor: string | null } },
>(
  ctx: SyncContext,
  fetchPage: (cursor: string | null) => Promise<P>,
  handle: (page: P) => Promise<void>,
): Promise<void> {
  let cursor: string | null = null;
  do {
    const page: P = await withRetry(ctx.deps, () => fetchPage(cursor));
    await handle(page);
    cursor = page.pageInfo.hasNextPage ? page.pageInfo.endCursor : null;
  } while (cursor);
}

async function startJob(ctx: SyncContext, importType: ImportType, label: string) {
  const job = await prisma.importJob.create({
    data: {
      businessId: ctx.businessId,
      importType,
      fileName: `Shopify sync: ${label} (${ctx.shopDomain})`,
      status: ImportStatus.PROCESSING,
    },
    select: { id: true },
  });
  return job.id;
}

async function finishJob(jobId: string, rows: number, warnings: CsvIssue[]): Promise<void> {
  await prisma.importJob.update({
    where: { id: jobId },
    data: {
      status: warnings.length ? ImportStatus.COMPLETED_WITH_WARNINGS : ImportStatus.COMPLETED,
      rowsTotal: rows,
      rowsImported: rows,
      errorSummary: warnings.length ? { errors: [], warnings: warnings.slice(0, 200) } : undefined,
    },
  });
}

const warning = (row: number, column: string, message: string): CsvIssue => ({
  row,
  column,
  message,
  severity: 'warning',
});

async function syncProducts(ctx: SyncContext, jobs: string[]): Promise<number> {
  const jobId = await startJob(ctx, ImportType.PRODUCTS, 'products');
  jobs.push(jobId);
  let count = 0;
  let missingCost = 0;
  await forEachPage(
    ctx,
    (cursor) =>
      shopifyGraphql<VariantsPage>(ctx.shopDomain, ctx.token, VARIANTS_QUERY, { cursor }).then(
        (data) => data.productVariants,
      ),
    async (page) => {
      const products = page.nodes.map(mapVariant);
      missingCost += products.filter((product) => product.costPrice === null).length;
      await saveProducts(ctx.businessId, jobId, products);
      count += products.length;
    },
  );
  const notes = missingCost
    ? [
        warning(
          1,
          'cost_price',
          `${missingCost} products have no cost per item in Shopify. Existing TillTally costs are kept; orders without a known cost are not imported.`,
        ),
      ]
    : [];
  await finishJob(jobId, count, notes);
  return count;
}

function orderWarnings(decisions: ReturnType<typeof decideOrder>[], offset: number): CsvIssue[] {
  return decisions.flatMap((decision, index) => {
    if (decision.kind !== 'upsert') return [];
    const { order } = decision;
    const row = offset + index + 1;
    const notes: CsvIssue[] = [];
    if (order.truncated)
      notes.push(warning(row, 'order', `${order.orderNumber}: ${TRUNCATION_NOTE}`));
    if (order.skippedItems > 0) {
      notes.push(
        warning(
          row,
          'sku',
          `${order.orderNumber}: ${order.skippedItems} custom or removed line items were skipped`,
        ),
      );
    }
    return notes;
  });
}

async function syncOrders(ctx: SyncContext, jobs: string[]) {
  const jobId = await startJob(ctx, ImportType.ORDERS, 'orders');
  jobs.push(jobId);
  const totals = { seen: 0, saved: 0, removed: 0 };
  const warnings: CsvIssue[] = [];
  const query = ordersSearch(ctx.ordersSince);
  await forEachPage(
    ctx,
    (cursor) =>
      shopifyGraphql<OrdersPage>(ctx.shopDomain, ctx.token, ORDERS_QUERY, { cursor, query }).then(
        (data) => data.orders,
      ),
    async (orders) => {
      const decisions = orders.nodes.map((node) => decideOrder(node, ctx.timeZone));
      warnings.push(...orderWarnings(decisions, totals.seen));
      const { saved, removed } = await saveOrders(ctx.businessId, jobId, decisions, ctx.shopDomain);
      totals.seen += orders.nodes.length;
      totals.saved += saved;
      totals.removed += removed;
    },
  );
  await finishJob(jobId, totals.saved, warnings);
  return totals;
}

export function describeSyncError(error: unknown): string {
  if (error instanceof ShopifySyncDataError) return error.message;
  if (error instanceof ShopifyApiError) {
    if (error.code === 'SHOPIFY_INVALID_TOKEN' || error.code === 'SHOPIFY_STORE_NOT_FOUND') {
      return `${error.message} Disconnect and reconnect Shopify with a new access token.`;
    }
    return error.message;
  }
  if (error instanceof Error && error.message === 'Secret could not be decrypted') {
    return 'The stored Shopify token could not be decrypted (the encryption key changed). Reconnect Shopify.';
  }
  return 'The sync stopped because of an unexpected error. Please try again; if it keeps failing, contact support.';
}

async function loadContext(businessId: string, deps: SyncDeps): Promise<SyncContext | null> {
  const connection = await prisma.shopifyConnection.findUnique({
    where: { businessId },
    select: {
      shopDomain: true,
      accessTokenSealed: true,
      ordersSyncedThrough: true,
      business: { select: { timezone: true } },
    },
  });
  if (!connection) return null;
  return {
    businessId,
    shopDomain: connection.shopDomain,
    token: getSecretBox().open(connection.accessTokenSealed),
    timeZone: connection.business.timezone,
    ordersSince: connection.ordersSyncedThrough,
    deps,
  };
}

async function failJobs(jobs: string[], message: string): Promise<void> {
  await prisma.importJob.updateMany({
    where: { id: { in: jobs }, status: ImportStatus.PROCESSING },
    data: {
      status: ImportStatus.FAILED,
      errorSummary: { errors: [{ row: 1, message, severity: 'error' }], warnings: [] },
    },
  });
}

// Runs one sync for a workspace whose lock the caller already holds, and always releases it.
export async function performShopifySync(
  businessId: string,
  startedAt: Date,
  deps: SyncDeps = defaultDeps,
): Promise<SyncResult> {
  const jobs: string[] = [];
  try {
    const ctx = await loadContext(businessId, deps);
    if (!ctx) return { status: 'failed', message: 'Shopify is not connected.' };
    const products = await syncProducts(ctx, jobs);
    const orders = await syncOrders(ctx, jobs);
    await prisma.shopifyConnection.updateMany({
      where: { businessId },
      data: {
        syncStartedAt: null,
        lastSyncedAt: new Date(),
        lastSyncStatus: ShopifySyncStatus.SUCCEEDED,
        lastSyncError: null,
        ordersSyncedThrough: new Date(startedAt.getTime() - ORDER_OVERLAP_MS),
      },
    });
    return { status: 'succeeded', products, orders: orders.saved, removedOrders: orders.removed };
  } catch (error) {
    const message = describeSyncError(error);
    if (!(error instanceof ShopifyApiError || error instanceof ShopifySyncDataError))
      logger.error({ err: error, businessId }, 'Shopify sync failed');
    await failJobs(jobs, message);
    await prisma.shopifyConnection.updateMany({
      where: { businessId },
      data: {
        syncStartedAt: null,
        lastSyncStatus: ShopifySyncStatus.FAILED,
        lastSyncError: message,
      },
    });
    return { status: 'failed', message };
  }
}

export async function runShopifySync(businessId: string, deps: SyncDeps = defaultDeps) {
  const startedAt = new Date();
  if (!(await acquireSyncLock(businessId, startedAt))) return { status: 'busy' as const };
  return performShopifySync(businessId, startedAt, deps);
}
