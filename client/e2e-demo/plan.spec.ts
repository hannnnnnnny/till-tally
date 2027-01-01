import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
test('planned edits remain separate from current stock and later evidence is scoped to both dates', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  const panel = page.getByRole('region', { name: 'Shopify inventory preview' });
  await panel.locator('input[type=file]').first().setInputFiles('sample-data/shopify/planned.csv');
  const place = panel.getByLabel('Inventory location');
  await place.selectOption('Demo South');
  await panel.getByLabel('Stock-count date').fill('2026-06-14');
  await panel.getByRole('button', { name: 'Preview counts' }).press('Enter');
  const summary = page.locator('summary').filter({ hasText: 'Proposed on-hand changes' });
  const review = panel.locator('details').filter({ has: summary });
  await summary.press('Enter');
  await expect(review).toContainText('8 → 0');
  await expect(review).toContainText('No target entered');
  await expect(review).toContainText('No quantity change');
  await review.getByLabel('Review only edited or invalid rows').check();
  await expect(review).not.toContainText('CONTROL');
  await expect(review).toContainText('8 → 0');
  await review.getByLabel('Review only edited or invalid rows').uncheck();
  const next = review.locator('input[type=file]');
  const day = review.getByLabel('Follow-up date');
  const compare = review.getByRole('button', { name: 'Compare recorded counts' });
  const csv = await readFile('sample-data/shopify/observed.csv', 'utf8');
  const load = (s: string) =>
    next.setInputFiles({ name: 'later.csv', mimeType: 'text/csv', buffer: Buffer.from(s) });
  await load(csv + 'STOCK,Demo South,5,8,\n');
  await expect(day).toBeEnabled();
  await day.fill('2026-06-15');
  await compare.click();
  await expect(review.getByRole('alert')).toContainText('Duplicate SKU at this location on row 6');
  await load(csv);
  await expect(day).toBeEnabled();
  await day.fill('2026-06-13');
  await compare.press('Enter');
  await expect(review.getByRole('alert')).toContainText('cannot precede');
  await day.fill('2026-06-14');
  await expect(review).toContainText('Confirm that the second export was taken later.');
  await day.fill('2026-06-15');
  await compare.press('Enter');
  await expect(review).toContainText('STOCK · Still at original count');
  await expect(review).toContainText('RETURNS · Matches target');
  await expect(review).toContainText('CONTROL · Missing follow-up row');
  await expect(review).toContainText('2026-06-15 · CSV Line 4');
  await review.getByLabel('Review unmatched targets').check();
  await expect(review).not.toContainText('Matches target');
  await expect(review).toContainText('Review the submitted target');
  await expect(review).toContainText('Check that the later export');
  await expect(
    panel.getByRole('table').getByRole('row').filter({ hasText: 'STOCK' }).getByRole('cell'),
  ).toHaveText(['8', '5']);
  await day.fill('2026-06-16');
  await expect(review.getByLabel('Review unmatched targets')).toHaveCount(0);
  await expect(review).not.toContainText('Still at original count');
  await place.selectOption('Demo North');
  await expect(review).toHaveCount(0);
  await expect(page.getByText('8 matched weekly rows')).toBeVisible();
});
