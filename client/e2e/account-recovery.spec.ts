import { expect, test, type Page } from '@playwright/test';
import { expectAccessible, expectNoHorizontalOverflow, mockSignedInApi } from './support/app';

const TOKEN = 'k'.repeat(40) + 'Z_-';

async function mockPublicApi(
  page: Page,
  handlers: Record<string, (body: Record<string, unknown>) => { status: number; json: unknown }>,
) {
  const calls: string[] = [];
  await page.route('**/api/**', async (route) => {
    const path = new URL(route.request().url()).pathname;
    calls.push(path);
    const handler = handlers[path];
    if (path === '/api/auth/refresh') {
      await route.fulfill({ status: 401, json: { error: { code: 'UNAUTHENTICATED' } } });
      return;
    }
    if (!handler) {
      await route.fulfill({ status: 404, json: { error: { message: 'Not mocked' } } });
      return;
    }
    const result = handler(route.request().postDataJSON() as Record<string, unknown>);
    await route.fulfill(result);
  });
  return calls;
}

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
});

test('requests a reset link without revealing whether the account exists', async ({ page }) => {
  await mockPublicApi(page, {
    '/api/auth/password/forgot': () => ({
      status: 202,
      json: { message: 'If an account exists for that email, we have sent a link.' },
    }),
  });
  await page.goto('/auth');
  await page.getByRole('link', { name: 'Forgot your password?' }).click();

  await expect(page.getByRole('heading', { name: 'Reset your password' })).toBeVisible();
  await page.getByRole('button', { name: 'Send reset link' }).click();
  await expect(page.getByText('Enter your email')).toBeVisible();
  await page.getByLabel('Email').fill('owner@shop.test');
  await page.getByRole('button', { name: 'Send reset link' }).click();

  await expect(page.getByText(/If an account exists for that email/)).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await expectAccessible(page, 'forgot password sent');
});

test('resets the password from the emailed link and hides the token', async ({ page }) => {
  let attempts = 0;
  await mockPublicApi(page, {
    '/api/auth/password/reset': (body) => {
      attempts += 1;
      expect(body.token).toBe(TOKEN);
      return attempts === 1
        ? {
            status: 400,
            json: { error: { code: 'WEAK_PASSWORD', message: 'Password is too common.' } },
          }
        : { status: 200, json: { reset: true } };
    },
  });
  await page.goto(`/reset-password?token=${TOKEN}`);

  await expect(page).not.toHaveURL(/token=/);
  await page.getByLabel('New password', { exact: true }).fill('copper-kettle-42');
  await page.getByLabel('Confirm new password').fill('copper-kettle-43');
  await page.getByRole('button', { name: 'Save new password' }).click();
  await expect(page.getByText('Passwords do not match')).toBeVisible();
  await expectAccessible(page, 'reset form with errors');

  await page.getByLabel('Confirm new password').fill('copper-kettle-42');
  await page.getByRole('button', { name: 'Save new password' }).click();
  await expect(page.getByText('Password is too common.')).toBeVisible();
  await page.getByRole('button', { name: 'Save new password' }).click();

  await expect(page.getByText(/signed out on every device/)).toBeVisible();
  await expect(page.getByRole('link', { name: 'Sign in with your new password' })).toBeVisible();
  await expectNoHorizontalOverflow(page);
});

test('explains a missing reset token and offers a new link', async ({ page }) => {
  await mockPublicApi(page, {});
  await page.goto('/reset-password');

  await expect(page.getByText(/incomplete or has expired/)).toBeVisible();
  await expect(page.getByRole('link', { name: 'Request a new link' })).toHaveAttribute(
    'href',
    '/forgot-password',
  );
});

test('verifies an email address exactly once', async ({ page }) => {
  const calls = await mockPublicApi(page, {
    '/api/auth/verify-email': () => ({ status: 200, json: { verified: true } }),
  });
  await page.goto(`/verify-email?token=${TOKEN}`);

  await expect(page.getByText('Thanks! Your email address is verified.')).toBeVisible();
  await expect(page).not.toHaveURL(/token=/);
  expect(calls.filter((path) => path === '/api/auth/verify-email')).toHaveLength(1);
  await expectAccessible(page, 'email verified');
});

test('shows why a verification link failed', async ({ page }) => {
  await mockPublicApi(page, {
    '/api/auth/verify-email': () => ({
      status: 400,
      json: { error: { code: 'INVALID_TOKEN', message: 'This link is invalid or has expired.' } },
    }),
  });
  await page.goto(`/verify-email?token=${TOKEN}`);

  await expect(page.getByText(/This link is invalid or has expired\./)).toBeVisible();
  await expect(page.getByRole('link', { name: 'Go to sign in' })).toBeVisible();
});

test('reminds unverified users and resends the email', async ({ page }) => {
  await mockSignedInApi(page, async (route, path) => {
    if (path === '/api/auth/me') {
      await route.fulfill({
        json: {
          user: { id: 'u1', name: 'Riley', email: 'riley@shop.test', emailVerified: false },
        },
      });
      return true;
    }
    if (path === '/api/auth/verify-email/resend') {
      await route.fulfill({ status: 202, json: { sent: true } });
      return true;
    }
    return false;
  });
  await page.goto('/workspace');

  await expect(page.getByText(/Please verify riley@shop\.test/)).toBeVisible();
  await expectAccessible(page, 'verification banner');
  await page.getByRole('button', { name: 'Resend email' }).click();
  await expect(page.getByText('We sent a new verification link to riley@shop.test.')).toBeVisible();
  await expectNoHorizontalOverflow(page);
});
