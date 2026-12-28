import { expect, test, type Page, type Route } from '@playwright/test';
import { expectAccessible, expectNoHorizontalOverflow, mockSignedInApi } from './support/app';

type Profile = {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  pendingEmail: string | null;
  createdAt: string;
};

const PROFILE: Profile = {
  id: 'user-1',
  name: 'Demo Owner',
  email: 'owner@example.com',
  emailVerified: true,
  pendingEmail: null,
  createdAt: '2026-11-01T00:00:00.000Z',
};

type Options = { failProfileOnce?: boolean };

async function mockAccountApi(page: Page, options: Options = {}) {
  let profile = { ...PROFILE };
  let profileFailures = options.failProfileOnce ? 1 : 0;
  const authHeaders: string[] = [];

  const fail = (route: Route, status: number, code: string, message: string) =>
    route.fulfill({ status, json: { error: { code, message } } });

  await mockSignedInApi(page, async (route, path, method) => {
    authHeaders.push(route.request().headers().authorization ?? '');
    const body = (route.request().postDataJSON() ?? {}) as Record<string, string>;

    if (path === '/api/account' && method === 'GET') {
      if (profileFailures-- > 0)
        return fail(route, 500, 'INTERNAL', 'Account service unavailable').then(() => true);
      await route.fulfill({ json: { profile } });
      return true;
    }
    if (path === '/api/account' && method === 'PATCH') {
      profile = { ...profile, name: body.name ?? profile.name };
      await route.fulfill({ json: { profile } });
      return true;
    }
    if (path === '/api/account/email') {
      if (body.currentPassword !== 'right-password-1') {
        await fail(route, 400, 'WRONG_PASSWORD', 'Your current password is not correct');
        return true;
      }
      await route.fulfill({ status: 202, json: { pendingEmail: body.newEmail } });
      return true;
    }
    if (path === '/api/account/password') {
      await route.fulfill({ json: { accessToken: 'rotated-access-token', expiresIn: 900 } });
      return true;
    }
    if (path === '/api/account/sessions/revoke-all') {
      await route.fulfill({ status: 204, body: '' });
      return true;
    }
    return false;
  });

  return { authHeaders };
}

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
});

test('recovers from a failed load and renames the account', async ({ page }) => {
  await mockAccountApi(page, { failProfileOnce: true });
  await page.goto('/settings');

  await expect(page.getByText('Account service unavailable')).toBeVisible();
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByRole('heading', { name: 'Account settings' })).toBeVisible();
  await expectAccessible(page, 'settings loaded');
  await expectNoHorizontalOverflow(page);

  await page.getByLabel('Name').fill('Riley Chen');
  await page.getByRole('button', { name: 'Save name' }).click();
  await expect(page.getByText('Your name was updated.')).toBeVisible();
});

test('changes the sign-in email only after confirmation', async ({ page }) => {
  await mockAccountApi(page);
  await page.goto('/settings');

  await page.getByLabel('New email').fill('new@example.com');
  await page.getByLabel('Current password', { exact: true }).first().fill('wrong');
  await page.getByRole('button', { name: 'Send confirmation link' }).click();
  await expect(page.getByText('Your current password is not correct')).toBeVisible();

  await page.getByLabel('New email').fill('new@example.com');
  await page.locator('#email-current-password').fill('right-password-1');
  await page.getByRole('button', { name: 'Send confirmation link' }).click();
  await expect(page.getByText(/We sent a confirmation link to new@example\.com/)).toBeVisible();
});

test('changes the password and keeps using the new session', async ({ page }) => {
  const { authHeaders } = await mockAccountApi(page);
  await page.goto('/settings');

  await page.locator('#current-password').fill('old-password-1');
  await page.locator('#new-password').fill('quiet-river-stone-8');
  await page.locator('#confirm-password').fill('quiet-river-stone-9');
  await page.getByRole('button', { name: 'Change password' }).click();
  await expect(page.getByText('Passwords do not match')).toBeVisible();

  await page.locator('#confirm-password').fill('quiet-river-stone-8');
  await page.getByRole('button', { name: 'Change password' }).click();
  await expect(page.getByText(/Password changed\. Other devices were signed out/)).toBeVisible();

  await page.getByLabel('Name').fill('After Rotation');
  await page.getByRole('button', { name: 'Save name' }).click();
  await expect(page.getByText('Your name was updated.')).toBeVisible();
  expect(authHeaders.at(-1)).toBe('Bearer rotated-access-token');
});

test('asks before signing out of every device', async ({ page }) => {
  await mockAccountApi(page);
  await page.goto('/settings');

  await page.getByRole('button', { name: 'Sign out of all devices' }).click();
  await expect(page.getByRole('button', { name: 'Keep me signed in' })).toBeFocused();
  await expectAccessible(page, 'sign out confirmation');
  await page.getByRole('button', { name: 'Sign out everywhere' }).click();

  await expect(page).toHaveURL(/\/auth$/);
  await expect(page.getByText('You were signed out on every device.')).toBeVisible();
});

test('confirms a new email from the emailed link', async ({ page }) => {
  await page.route('**/api/**', async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/api/account/email/confirm') {
      await route.fulfill({ json: { email: 'new@example.com' } });
      return;
    }
    await route.fulfill({ status: 401, json: { error: { code: 'UNAUTHENTICATED' } } });
  });
  await page.goto(`/confirm-email-change?token=${'q'.repeat(43)}`);

  await expect(page.getByText('Done! You now sign in with new@example.com.')).toBeVisible();
  await expect(page).not.toHaveURL(/token=/);
});
test('keyboard language changes keep profile edits and survive browser navigation', async ({
  page,
}) => {
  await mockAccountApi(page);
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/settings');
  await page.evaluate(() => localStorage.setItem('tilltally.language', 'constructor'));
  await page.reload();
  const picker = page.getByRole('combobox', { name: 'Language', exact: true });
  await expect(picker).toHaveValue('en');
  await page.locator('#profile-name').fill('Revenue');
  await picker.press('ArrowDown');
  for (const [code, label, heading, products] of [
    ['zh-CN', '语言', '账户设置', '商品'],
    ['ko', '언어', '계정 설정', '상품'],
    ['ja', '言語', 'アカウント設定', '商品'],
    ['en', 'Language', 'Account settings', 'Products'],
  ]) {
    const select = page.getByRole('combobox', { name: label, exact: true });
    await expect(select).toHaveValue(code);
    await expect(page.getByText(heading, { exact: true })).toBeVisible();
    await expect(page.locator('#profile-name')).toHaveValue('Revenue');
    await expect(page.getByRole('link', { name: products, exact: true })).toBeVisible();
    await expectNoHorizontalOverflow(page);
    await select.press(code === 'ja' ? 'Home' : 'ArrowDown');
  }
  await page.getByRole('link', { name: '商品', exact: true }).click();
  await page.goBack();
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
  await page.reload();
  await expect(page.getByText('账户设置', { exact: true })).toBeVisible();
});

test('existing validation, document title and language survive a new tab without changing account data', async ({
  page,
  context,
}) => {
  await mockAccountApi(page);
  await page.goto('/settings');
  await page.locator('#profile-name').fill(' ');
  await page.getByRole('button', { name: 'Save name' }).click();
  await expect(page.getByText('Enter your name')).toBeVisible();
  await page.getByRole('combobox', { name: 'Language', exact: true }).selectOption('ja');
  await expect(page.getByText('名前を入力')).toBeVisible();
  await expect(page).toHaveTitle('TillTally - 小売経営分析');
  await expect(page.locator('#profile-name')).toHaveValue(' ');
  const second = await context.newPage();
  await mockAccountApi(second);
  await second.goto('/settings');
  await expect(second.getByRole('combobox', { name: '言語', exact: true })).toHaveValue('ja');
  await expect(second.locator('#profile-name')).toHaveValue('Demo Owner');
  await second.getByRole('combobox', { name: '言語', exact: true }).selectOption('ko');
  await expect(page.getByText('이름 입력')).toBeVisible();
  await expect(page.locator('#profile-name')).toHaveValue(' ');
});
