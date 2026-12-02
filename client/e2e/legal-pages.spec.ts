import { expect, test } from '@playwright/test';
import { expectAccessible, expectNoHorizontalOverflow } from './support/app';

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.route('**/api/**', (route) =>
    route.fulfill({ status: 401, json: { error: { code: 'UNAUTHENTICATED' } } }),
  );
});

for (const { path, heading } of [
  { path: '/privacy', heading: 'Privacy policy' },
  { path: '/terms', heading: 'Terms of service' },
]) {
  test(`${heading} is public and flagged as an unreviewed template`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
    await expect(page.getByRole('note')).toContainText('Template only');
    await expectNoHorizontalOverflow(page);
    await expectAccessible(page, heading);
  });
}

test('help page answers common questions and links to support', async ({ page }) => {
  await page.goto('/help');
  await expect(page.getByRole('heading', { level: 1, name: 'Help and FAQ' })).toBeVisible();
  await expect(page.getByRole('note')).toHaveCount(0);

  await page.getByText('Who can see and change my workspace?').click();
  await expect(page.getByText(/Only people you invite/)).toBeVisible();

  const footer = page.getByRole('navigation', { name: 'Legal and help' });
  await expect(footer.getByRole('link', { name: 'Contact support' })).toHaveAttribute(
    'href',
    /^mailto:/,
  );
  await footer.getByRole('link', { name: 'Terms' }).click();
  await expect(page).toHaveURL(/\/terms$/);
  await expectNoHorizontalOverflow(page);
  await expectAccessible(page, 'help');
});

test('registration shows the terms and privacy links', async ({ page }) => {
  await page.goto('/auth');
  await page.getByRole('button', { name: 'Register', exact: true }).click();
  await expect(page.getByText('By creating an account you agree to the')).toBeVisible();
  await page.getByRole('link', { name: 'Privacy policy' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Privacy policy' })).toBeVisible();
});
