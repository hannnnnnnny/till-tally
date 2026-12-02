import { expect, test, type Page } from '@playwright/test';
import { expectAccessible, expectNoHorizontalOverflow, mockSignedInApi } from './support/app';

const BUSINESS = { id: 'business-1', name: 'Kiwi Corner Store', role: 'OWNER' };

async function mockWorkspaceApi(page: Page, role = 'OWNER') {
  let businesses = [{ ...BUSINESS, role }];
  const deletes: unknown[] = [];

  await mockSignedInApi(page, async (route, path, method) => {
    if (path === '/api/businesses' && method === 'GET') {
      await route.fulfill({ json: { data: businesses } });
      return true;
    }
    if (path === '/api/businesses/business-1/export') {
      await route.fulfill({
        body: 'PK-fake-zip',
        headers: {
          'content-type': 'application/zip',
          'content-disposition':
            'attachment; filename="tilltally-kiwi-corner-store-2026-12-02.zip"',
        },
      });
      return true;
    }
    if (path === '/api/businesses/business-1' && method === 'DELETE') {
      deletes.push(route.request().postDataJSON());
      businesses = [];
      await route.fulfill({ status: 204, body: '' });
      return true;
    }
    return false;
  });

  return { deletes };
}

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
});

test('exports workspace data as a download', async ({ page }) => {
  await mockWorkspaceApi(page);
  await page.goto('/workspace');

  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export workspace data' }).click();

  expect((await download).suggestedFilename()).toBe('tilltally-kiwi-corner-store-2026-12-02.zip');
  await expect(page.getByText('Your export has been downloaded.')).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await expectAccessible(page, 'workspace data panel');
});

test('deletes a workspace only after its name is typed', async ({ page }) => {
  const { deletes } = await mockWorkspaceApi(page);
  await page.goto('/workspace');

  await page.getByRole('button', { name: 'Delete workspace' }).click();
  const dialog = page.getByRole('dialog', { name: 'Delete this workspace?' });
  const confirm = dialog.getByRole('button', { name: 'Delete workspace' });
  await expect(confirm).toBeDisabled();
  await expectAccessible(page, 'delete workspace dialog');

  await dialog.getByLabel(/Type Kiwi Corner Store to confirm/).fill('Kiwi Corner');
  await expect(confirm).toBeDisabled();
  await dialog.getByLabel(/Type Kiwi Corner Store to confirm/).fill('Kiwi Corner Store');
  await confirm.click();

  await expect(dialog).toBeHidden();
  expect(deletes).toEqual([{ confirmName: 'Kiwi Corner Store' }]);
  await expect(page.getByText('No businesses yet.')).toBeVisible();
});

test('hides export and deletion from viewers', async ({ page }) => {
  await mockWorkspaceApi(page, 'VIEWER');
  await page.goto('/workspace');

  await expect(page.getByRole('heading', { name: 'Your businesses' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Export workspace data' })).toHaveCount(0);
});

test('deletes the account after password and DELETE confirmation', async ({ page }) => {
  let attempts = 0;
  await mockSignedInApi(page, async (route, path) => {
    if (path === '/api/account') {
      await route.fulfill({
        json: {
          profile: {
            id: 'user-1',
            name: 'Demo Owner',
            email: 'owner@example.com',
            emailVerified: true,
            pendingEmail: null,
            createdAt: '2026-11-01T00:00:00.000Z',
          },
        },
      });
      return true;
    }
    if (path === '/api/account/delete') {
      attempts += 1;
      await route.fulfill(
        attempts === 1
          ? {
              status: 409,
              json: {
                error: {
                  code: 'OWNS_SHARED_WORKSPACES',
                  message: 'Transfer ownership or delete these workspaces first: Kiwi Corner Store',
                },
              },
            }
          : { status: 204, body: '' },
      );
      return true;
    }
    return false;
  });
  await page.goto('/settings');

  await page.getByRole('button', { name: 'Delete my account' }).click();
  const dialog = page.getByRole('dialog', { name: 'Delete your account?' });
  const confirm = dialog.getByRole('button', { name: 'Delete my account' });
  await dialog.getByLabel('Type DELETE to confirm').fill('DELETE');
  await expect(confirm).toBeDisabled();
  await dialog.getByLabel('Your password').fill('my-password-1');
  await confirm.click();
  await expect(dialog.getByRole('alert')).toContainText('Kiwi Corner Store');

  await confirm.click();
  await expect(page).toHaveURL(/\/auth$/);
  await expect(page.getByText('Your account has been deleted.')).toBeVisible();
});
