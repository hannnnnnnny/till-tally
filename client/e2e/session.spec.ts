import { expect, test, type Page } from '@playwright/test';

async function mockSession(page: Page, refreshResults: number[]) {
  const refreshCalls: number[] = [];
  await page.route('**/api/**', async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/api/auth/refresh') {
      const status = refreshResults[refreshCalls.length] ?? 200;
      refreshCalls.push(status);
      await route.fulfill(
        status === 200
          ? { json: { accessToken: `token-${refreshCalls.length}`, expiresIn: 900 } }
          : { status, json: { error: { code: 'UNAUTHENTICATED', message: 'Session ended' } } },
      );
      return;
    }
    if (path === '/api/auth/me') {
      await route.fulfill({
        json: { user: { id: 'u1', name: 'Demo', email: 'demo@example.com' } },
      });
      return;
    }
    if (path === '/api/businesses') {
      await route.fulfill({ json: { data: [{ id: 'business-1', name: 'Shop', role: 'OWNER' }] } });
      return;
    }
    if (path === '/api/businesses/business-1/members') {
      await route.fulfill({ json: { members: [], invites: [] } });
      return;
    }
    await route.fulfill({ status: 404, json: { error: { message: 'Not mocked' } } });
  });
  return refreshCalls;
}

test('refreshes the session before the access token expires', async ({ page }) => {
  await page.clock.install();
  const refreshCalls = await mockSession(page, [200, 200, 200]);
  await page.goto('/workspace');
  await expect(page.getByRole('heading', { name: 'Business settings' })).toBeVisible();
  expect(refreshCalls).toHaveLength(1);

  await page.clock.fastForward('14:30');
  await expect.poll(() => refreshCalls.length).toBe(2);
  await expect(page.getByRole('heading', { name: 'Business settings' })).toBeVisible();
});

test('retries once when another tab refreshed at the same moment', async ({ page }) => {
  await page.clock.install();
  const refreshCalls = await mockSession(page, [200, 409, 200]);
  await page.goto('/workspace');
  await expect(page.getByRole('heading', { name: 'Business settings' })).toBeVisible();

  await page.clock.fastForward('14:30');
  await page.clock.fastForward(1_000);
  await expect.poll(() => refreshCalls).toEqual([200, 409, 200]);
  await expect(page).toHaveURL(/\/workspace$/);
});

test('signs out with an explanation when the session can no longer be renewed', async ({
  page,
}) => {
  await page.clock.install();
  await mockSession(page, [200, 401]);
  await page.goto('/workspace');
  await expect(page.getByRole('heading', { name: 'Business settings' })).toBeVisible();

  await page.clock.fastForward('14:30');
  await expect(page).toHaveURL(/\/auth$/);
  await expect(page.getByText('Your session has ended. Please sign in again.')).toBeVisible();
});

test('tells people when they are offline', async ({ page, context }) => {
  await mockSession(page, []);
  await page.goto('/workspace');
  await expect(page.getByRole('heading', { name: 'Business settings' })).toBeVisible();

  await context.setOffline(true);
  await expect(page.getByText(/You are offline/)).toBeVisible();
  await context.setOffline(false);
  await expect(page.getByText(/You are offline/)).toHaveCount(0);
});
