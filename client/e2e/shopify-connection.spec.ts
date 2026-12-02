import { expect, test, type Page } from '@playwright/test';
import {
  BUSINESS_ID,
  expectAccessible,
  expectNoHorizontalOverflow,
  mockSignedInApi,
} from './support/app';

const SHOPIFY_PATH = `/api/businesses/${BUSINESS_ID}/integrations/shopify`;
const TOKEN = `shpat_${'a'.repeat(32)}`;

const CONNECTED = {
  shopDomain: 'kiwi-goods.myshopify.com',
  shopName: 'Kiwi Goods',
  shopCurrency: 'AUD',
  scopes: ['read_products', 'read_inventory', 'read_orders'],
  connectedAt: '2026-12-02T09:00:00.000Z',
  connectedBy: 'Demo Owner',
  syncing: false,
  lastSyncedAt: null as string | null,
  lastSyncStatus: null as 'SUCCEEDED' | 'FAILED' | null,
  lastSyncError: null as string | null,
};

type Options = { role?: string; rejectFirst?: boolean; syncFails?: boolean; connected?: boolean };
type Calls = { sent: unknown[]; syncs: number; historyLoads: number };

async function mockShopifyApi(page: Page, options: Options = {}): Promise<Calls> {
  const { role = 'OWNER', rejectFirst = false, syncFails = false } = options;
  let connection: typeof CONNECTED | null = options.connected ? { ...CONNECTED } : null;
  let pollsUntilDone = 0;
  const calls: Calls = { sent: [], syncs: 0, historyLoads: 0 };
  const canManage = role === 'OWNER' || role === 'ADMIN';

  function advanceSync() {
    if (!connection?.syncing || (pollsUntilDone -= 1) > 0) return;
    connection = syncFails
      ? {
          ...connection,
          syncing: false,
          lastSyncStatus: 'FAILED',
          lastSyncError:
            'Shopify rejected the stored access token. Disconnect and reconnect Shopify with a new access token.',
        }
      : {
          ...connection,
          syncing: false,
          lastSyncStatus: 'SUCCEEDED',
          lastSyncedAt: '2026-12-02T09:05:00.000Z',
        };
  }

  await mockSignedInApi(page, async (route, path, method) => {
    if (path === '/api/businesses') {
      await route.fulfill({
        json: { data: [{ id: BUSINESS_ID, name: 'Kiwi Corner', role, currency: 'NZD' }] },
      });
      return true;
    }
    if (path === '/api/import/jobs') {
      calls.historyLoads += 1;
      await route.fulfill({ json: { data: [], meta: { page: 1, pageSize: 10, total: 0 } } });
      return true;
    }
    if (path === `${SHOPIFY_PATH}/sync` && method === 'POST') {
      calls.syncs += 1;
      if (connection) connection = { ...connection, syncing: true };
      pollsUntilDone = 2;
      await route.fulfill({ status: 202, json: { status: 'started' } });
      return true;
    }
    if (path !== SHOPIFY_PATH) return false;
    if (method === 'PUT') {
      calls.sent.push(route.request().postDataJSON());
      if (rejectFirst && calls.sent.length === 1) {
        await route.fulfill({
          status: 422,
          json: {
            error: { code: 'SHOPIFY_INVALID_TOKEN', message: 'Shopify rejected the access token.' },
          },
        });
        return true;
      }
      connection = { ...CONNECTED };
    }
    if (method === 'DELETE') {
      connection = null;
      await route.fulfill({ status: 204 });
      return true;
    }
    if (method === 'GET') advanceSync();
    await route.fulfill({ json: { connection, canManage } });
    return true;
  });
  return calls;
}

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
});

test('connects a store, runs the first sync, and disconnects after confirming', async ({
  page,
}) => {
  const calls = await mockShopifyApi(page, { rejectFirst: true });
  await page.goto('/imports');

  await expect(page.getByRole('heading', { name: 'Shopify' })).toBeVisible();
  await page.getByLabel('Store address').fill('kiwi-goods');
  await page.getByLabel('Admin API access token').fill(TOKEN);
  await page.getByRole('button', { name: 'Connect Shopify' }).click();
  await expect(page.getByText('Shopify rejected the access token.')).toBeVisible();
  await expect(page.getByLabel('Admin API access token')).toHaveValue('');

  await page.getByLabel('Admin API access token').fill(TOKEN);
  await page.getByRole('button', { name: 'Connect Shopify' }).click();
  await expect(
    page.getByText(/Connected to Kiwi Goods. The first sync has started./),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'Syncing...' })).toBeDisabled();
  expect(calls.sent[1]).toEqual({ shopDomain: 'kiwi-goods', accessToken: TOKEN });
  expect(calls.syncs).toBe(1);

  const historyBefore = calls.historyLoads;
  await expect(
    page.getByText('Shopify sync finished. See import history for details.'),
  ).toBeVisible({
    timeout: 15_000,
  });
  await expect.poll(() => calls.historyLoads).toBeGreaterThan(historyBefore);
  await expect(page.getByText(/sells in AUD, but the workspace reports in NZD/)).toBeVisible();
  await expect(page.locator('body')).not.toContainText(TOKEN);
  await expectNoHorizontalOverflow(page);
  await expectAccessible(page, 'shopify connected');

  await page.getByRole('button', { name: 'Disconnect Shopify' }).click();
  const dialog = page.getByRole('dialog', { name: 'Disconnect Shopify?' });
  await dialog.getByRole('button', { name: 'Disconnect' }).click();
  await expect(page.getByText('Shopify was disconnected.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Connect Shopify' })).toBeVisible();
});

test('explains a failed sync and how to fix it', async ({ page }) => {
  await mockShopifyApi(page, { connected: true, syncFails: true });
  await page.goto('/imports');
  await page.getByRole('button', { name: 'Sync now' }).click();
  await expect(page.getByText(/Disconnect and reconnect Shopify/).first()).toBeVisible({
    timeout: 15_000,
  });
  await expect(page.getByText(/^Failed/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Sync now' })).toBeEnabled();
});

test('viewers see the status but cannot connect or sync', async ({ page }) => {
  await mockShopifyApi(page, { role: 'VIEWER' });
  await page.goto('/imports');
  await expect(page.getByText(/Ask an admin or the owner to connect it/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Connect Shopify' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Sync now' })).toHaveCount(0);
});
