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
};

type Options = { role?: string; rejectFirst?: boolean };

async function mockShopifyApi(page: Page, { role = 'OWNER', rejectFirst = false }: Options = {}) {
  let connection: typeof CONNECTED | null = null;
  let attempts = 0;
  const sent: unknown[] = [];
  await mockSignedInApi(page, async (route, path, method) => {
    if (path === '/api/businesses') {
      await route.fulfill({
        json: { data: [{ id: BUSINESS_ID, name: 'Kiwi Corner', role, currency: 'NZD' }] },
      });
      return true;
    }
    if (path === '/api/import/jobs') {
      await route.fulfill({ json: { data: [], meta: { page: 1, pageSize: 10, total: 0 } } });
      return true;
    }
    if (path !== SHOPIFY_PATH) return false;
    const canManage = role === 'OWNER' || role === 'ADMIN';
    if (method === 'PUT') {
      attempts += 1;
      sent.push(route.request().postDataJSON());
      if (rejectFirst && attempts === 1) {
        await route.fulfill({
          status: 422,
          json: {
            error: { code: 'SHOPIFY_INVALID_TOKEN', message: 'Shopify rejected the access token.' },
          },
        });
        return true;
      }
      connection = CONNECTED;
    }
    if (method === 'DELETE') {
      connection = null;
      await route.fulfill({ status: 204 });
      return true;
    }
    await route.fulfill({ json: { connection, canManage } });
    return true;
  });
  return sent;
}

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
});

test('connects a Shopify store, warns about currency, and disconnects after confirming', async ({
  page,
}) => {
  const sent = await mockShopifyApi(page, { rejectFirst: true });
  await page.goto('/imports');

  await expect(page.getByRole('heading', { name: 'Shopify' })).toBeVisible();
  await page.getByLabel('Store address').fill('kiwi-goods');
  await page.getByLabel('Admin API access token').fill(TOKEN);
  await page.getByRole('button', { name: 'Connect Shopify' }).click();
  await expect(page.getByText('Shopify rejected the access token.')).toBeVisible();
  await expect(page.getByLabel('Admin API access token')).toHaveValue('');

  await page.getByLabel('Admin API access token').fill(TOKEN);
  await page.getByRole('button', { name: 'Connect Shopify' }).click();
  await expect(page.getByText('Connected to Kiwi Goods.')).toBeVisible();
  await expect(page.getByText(/sells in AUD, but the workspace reports in NZD/)).toBeVisible();
  expect(sent[1]).toEqual({ shopDomain: 'kiwi-goods', accessToken: TOKEN });
  await expect(page.locator('body')).not.toContainText(TOKEN);
  await expectNoHorizontalOverflow(page);
  await expectAccessible(page, 'shopify connected');

  await page.getByRole('button', { name: 'Disconnect Shopify' }).click();
  const dialog = page.getByRole('dialog', { name: 'Disconnect Shopify?' });
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Disconnect' }).click();
  await expect(page.getByText('Shopify was disconnected.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Connect Shopify' })).toBeVisible();
});

test('viewers see the status but cannot connect', async ({ page }) => {
  await mockShopifyApi(page, { role: 'VIEWER' });
  await page.goto('/imports');
  await expect(page.getByText(/Ask an admin or the owner to connect it/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Connect Shopify' })).toHaveCount(0);
});
