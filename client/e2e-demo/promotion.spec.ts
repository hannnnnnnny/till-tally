import { test, expect } from '@playwright/test';
test('a planned discount isolates losses from zero and incomplete costs without changing the weekly brief', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  const summary = page.locator('summary').filter({ hasText: 'Check a planned discount' });
  await summary.press('Enter');
  const panel = summary.locator('..');
  await panel.getByRole('button', { name: 'Use sample prices' }).press('Enter');
  const lines = panel.getByRole('listitem');
  await expect(lines).toHaveCount(4);
  await expect(lines.first()).toContainText('STOCK · Below cost');
  await expect(lines.first()).toContainText('−$1.00');
  await expect(lines.first()).toContainText('−6.67%');
  await expect(lines.filter({ hasText: 'CONTROL' })).toContainText('At cost');
  await expect(lines.filter({ hasText: 'RETURNS' })).toContainText('100.00%');
  await expect(lines.filter({ hasText: 'UNKNOWN' })).toContainText('Enter cost');
  await panel.getByLabel('Unit cost · UNKNOWN').fill('20.01');
  await expect(lines.first()).toContainText('UNKNOWN · Below cost');
  const rate = panel.getByLabel('Discount (%)');
  await rate.fill('20');
  await expect(lines.filter({ hasText: 'STOCK' })).toContainText('At cost');
  await rate.fill('101');
  await expect(lines).toHaveCount(0);
  await rate.fill('100');
  await expect(lines.first()).toContainText('Gross margin Unavailable');
  await panel.getByRole('button', { name: 'Clear scenario' }).click();
  await expect(lines).toHaveCount(0);
  await expect(page.locator('body')).toContainText('$1,080.00');
  await expect(page.locator('body')).toContainText('8 matched weekly rows');
});
