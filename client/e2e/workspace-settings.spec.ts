import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { expectAccessible, mockSignedInApi } from './support/app';

const demoApi = JSON.parse(
  readFileSync(new URL('./fixtures/demoApi.json', import.meta.url), 'utf8'),
) as Record<string, unknown>;

test('owners change the workspace currency and time zone', async ({ page }) => {
  let business = {
    id: 'business-1',
    name: 'Kiwi Corner Store',
    role: 'OWNER',
    currency: 'NZD',
    timezone: 'Pacific/Auckland',
  };
  const updates: unknown[] = [];
  await mockSignedInApi(page, async (route, path, method) => {
    if (path === '/api/businesses' && method === 'GET') {
      await route.fulfill({ json: { data: [business] } });
      return true;
    }
    if (path === '/api/businesses/business-1' && method === 'PATCH') {
      const body = route.request().postDataJSON() as Partial<typeof business>;
      updates.push(body);
      business = { ...business, ...body };
      await route.fulfill({ json: business });
      return true;
    }
    if (path === '/api/businesses/business-1/members') {
      await route.fulfill({ json: { members: [], invites: [] } });
      return true;
    }
    return false;
  });
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/workspace');

  await page.getByLabel('Currency').selectOption('AUD');
  await page.getByLabel('Time zone').selectOption('Australia/Sydney');
  await page.getByRole('button', { name: 'Save settings' }).click();

  await expect(page.getByText('Workspace settings saved.')).toBeVisible();
  expect(updates[0]).toMatchObject({ currency: 'AUD', timezone: 'Australia/Sydney' });
  await expectAccessible(page, 'workspace settings');
});

test('shows money in the workspace currency', async ({ page }) => {
  await mockSignedInApi(page, async (route, path) => {
    if (path === '/api/businesses') {
      await route.fulfill({
        json: { data: [{ id: 'business-1', name: 'London Shop', role: 'OWNER', currency: 'GBP' }] },
      });
      return true;
    }
    if (path in demoApi) {
      await route.fulfill({ json: demoApi[path] });
      return true;
    }
    return false;
  });
  await page.goto('/dashboard');

  const revenue = page
    .getByRole('link')
    .filter({ hasText: /^Revenue/ })
    .locator('p.tabular-nums');
  await expect(revenue).toHaveText(/^£[\d,]+\.\d{2}$/);
});
