import { expect, test, type Page } from '@playwright/test';
import { expectAccessible, mockSignedInApi } from './support/app';

async function signInAsViewer(page: Page) {
  await mockSignedInApi(page, async (route, path) => {
    if (path === '/api/businesses') {
      await route.fulfill({
        json: { data: [{ id: 'business-1', name: 'Kiwi Corner Store', role: 'VIEWER' }] },
      });
      return true;
    }
    if (path === '/api/import/jobs') {
      await route.fulfill({
        json: { data: [], meta: { page: 1, pageSize: 10, total: 0, totalPages: 0 } },
      });
      return true;
    }
    if (path === '/api/reports/weekly') {
      await route.fulfill({
        status: 404,
        json: { error: { code: 'NOT_FOUND', message: 'Weekly report not found' } },
      });
      return true;
    }
    if (path === '/api/products/performance') {
      await route.fulfill({
        json: { data: [], meta: { page: 1, pageSize: 25, total: 0, totalPages: 0 } },
      });
      return true;
    }
    return false;
  });
}

test('viewers see why they cannot import and cannot upload', async ({ page }) => {
  await signInAsViewer(page);
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/imports');

  await expect(page.getByText(/Only admins and the owner can import data/)).toBeVisible();
  await expect(page.locator('#csv-file')).toBeDisabled();
  await expectAccessible(page, 'viewer imports');
});

test('viewers are not offered weekly report generation', async ({ page }) => {
  await signInAsViewer(page);
  await page.goto('/reports/weekly');

  await expect(
    page.getByText(/An analyst, admin or the owner of this workspace can generate/),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: /^Generate/ })).toHaveCount(0);
});
