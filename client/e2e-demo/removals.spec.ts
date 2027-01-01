import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test('damage, donations and promotions stay outside weekly sales and retain event costs by date', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  const summary = page.locator('summary').filter({ hasText: 'Non-sale removals' });
  await summary.press('Enter');
  const panel = page.locator('details').filter({ has: summary });
  await panel.getByRole('button', { name: 'Use removal sample' }).press('Enter');
  const totals = panel.getByRole('status');
  await expect(totals).toContainText('Units removed · 7');
  await expect(totals).toContainText('CSV Line 4');
  await panel.getByLabel('Removal reason').selectOption('damaged');
  await expect(totals).toContainText('Units removed · 4');
  await expect(totals).toContainText('Unavailable');
  await panel.getByLabel('Removal site').selectOption('Demo South');
  await expect(totals).toContainText('Units removed · 3');
  await expect(totals).toContainText('$6.03');
  const saved = page.waitForEvent('download');
  await panel.getByRole('button', { name: 'Download filtered removals' }).press('Enter');
  const csv = await readFile(await (await saved).path(), 'utf8');
  expect(csv).toContain('damaged,-2,2.01,4.02,2');
  expect(csv).not.toContain('EX-03');
  await page.getByLabel('Review week ending').selectOption('2026-06-07');
  await expect(totals).toContainText('$19.90');
  await expect(panel).not.toContainText('EX-01');
  await panel.getByLabel('Removal reason').selectOption('donation');
  await expect(totals).toContainText('No matching records');
  await expect(panel.getByRole('button', { name: 'Download filtered removals' })).toHaveCount(0);
  await page.getByLabel('Review week ending').selectOption('2026-06-14');
  await expect(totals).toContainText('$0.00');
  await expect(page.getByText('8 matched weekly rows')).toBeVisible();
  await page.getByText(/Weekly stock sheet · 2026-06-14/).press('Enter');
  await expect(page.locator('.stock-sheet')).toContainText('$1,080.00');
  await page.getByRole('button', { name: 'Reset demo', exact: true }).click();
  await expect(panel.locator('select')).toHaveCount(0);
});
