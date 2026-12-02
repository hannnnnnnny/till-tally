import { expect, test, type Page } from '@playwright/test';
import { expectAccessible, expectNoHorizontalOverflow, mockSignedInApi } from './support/app';

const EMPTY_SUMMARY = {
  range: { from: '2026-11-03', to: '2026-12-02' },
  kpis: {
    totalSales: 0,
    grossProfit: 0,
    grossMarginPct: 0,
    orders: 0,
    averageOrderValue: 0,
    unitsSold: 0,
    lowStockItems: 0,
    slowMovers: 0,
  },
};

async function mockNewWorkspace(page: Page) {
  const counts = { summary: 0, sampleData: 0 };
  await mockSignedInApi(page, async (route, path, method) => {
    if (path === '/api/businesses/business-1/onboarding') {
      await route.fulfill({
        json: {
          emailVerified: true,
          hasData: false,
          hasTeam: false,
          canImport: true,
          canInvite: true,
        },
      });
      return true;
    }
    if (path === '/api/businesses/business-1/sample-data' && method === 'POST') {
      counts.sampleData += 1;
      await route.fulfill({ status: 201, json: { products: 10, orders: 159 } });
      return true;
    }
    if (path === '/api/dashboard/summary') {
      counts.summary += 1;
      await route.fulfill({ json: EMPTY_SUMMARY });
      return true;
    }
    if (path === '/api/dashboard/sales-trend') {
      await route.fulfill({ json: { interval: 'day', points: [] } });
      return true;
    }
    if (path === '/api/dashboard/channel-breakdown') {
      await route.fulfill({ json: { channels: [] } });
      return true;
    }
    if (path === '/api/import/jobs') {
      await route.fulfill({
        json: { data: [], meta: { page: 1, pageSize: 10, total: 0, totalPages: 0 } },
      });
      return true;
    }
    return false;
  });
  return counts;
}

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
});

test('guides a new workspace and adds sample data in one click', async ({ page }) => {
  const counts = await mockNewWorkspace(page);
  await page.goto('/dashboard');

  const checklist = page.getByRole('region', { name: 'Get started with TillTally' });
  await expect(checklist).toBeVisible();
  await expect(checklist.getByText('Verify your email (done)')).toBeAttached();
  await expectAccessible(page, 'onboarding checklist');
  await expectNoHorizontalOverflow(page);

  const summaryCallsBefore = counts.summary;
  await checklist.getByRole('button', { name: 'explore with sample data' }).click();

  await expect(checklist.getByText('Add your sales and products (done)')).toBeAttached();
  expect(counts.sampleData).toBe(1);
  await expect.poll(() => counts.summary).toBeGreaterThan(summaryCallsBefore);
});

test('remembers when the checklist is dismissed', async ({ page }) => {
  await mockNewWorkspace(page);
  await page.goto('/dashboard');

  await page.getByRole('button', { name: 'Hide getting started checklist' }).click();
  await expect(page.getByRole('region', { name: 'Get started with TillTally' })).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Performance overview' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Get started with TillTally' })).toHaveCount(0);
});

test('offers a ready-to-fill CSV template on the import page', async ({ page }) => {
  await mockNewWorkspace(page);
  await page.goto('/imports');

  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download the orders template' }).click();
  expect((await download).suggestedFilename()).toBe('tilltally-orders-template.csv');
});
