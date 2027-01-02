import { expect, test } from '@playwright/test';
test('minimum watch remains separate from risk rules and follows the viewed week until reset', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  const summary = page.locator('summary').filter({ hasText: 'My stock minimums' });
  const panel = summary.locator('..');
  await summary.press('Enter');
  const field = (sku: string) => panel.getByRole('textbox', { name: sku });
  await field('STOCK').fill('15');
  await field('CONTROL').fill('40');
  await field('RETURNS').fill('0');
  await expect(summary).toContainText('At or below minimum · 2');
  const first = panel.getByRole('listitem').first();
  await expect(first).toContainText('STOCK · Newly at or below');
  await expect(first).toContainText('40 → 12');
  await expect(first).toContainText('Starting sample · Row 2');
  await expect(panel).toContainText('CONTROL · Both weeks at or below');
  await page
    .getByLabel('Choose a synthetic or sanitized weekly CSV')
    .setInputFiles('sample-data/weekly-review/stock-sheet.csv');
  await page.getByRole('button', { name: 'Apply weekly import' }).click();
  await expect(summary).toContainText('Verify count · 2');
  await summary.press('Enter');
  await expect(panel).toContainText('Count from another date 2026-06-19');
  await expect(panel).toContainText('No row this week');
  await field('STOCK').fill('0');
  await expect(first).toContainText('12 → 0');
  await field('STOCK').fill('-2');
  await expect(panel.getByRole('alert')).toBeVisible();
  await field('STOCK').fill('');
  await expect(summary).not.toContainText('At or below minimum');
  await page.getByLabel('Review week ending').selectOption('2026-06-14');
  await expect(summary).toContainText('At or below minimum · 1');
  await page.getByRole('button', { name: 'Reset demo' }).click();
  await expect(summary).toHaveCount(1);
  await expect(summary).not.toContainText('At or below minimum');
});
