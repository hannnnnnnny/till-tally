import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test('find uncounted items and recount differences at one location, keeping the roster intact', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  const panel = page.getByRole('region', { name: 'Shopify inventory preview' });
  await panel.locator('input[type=file]').setInputFiles('sample-data/shopify/location-review.csv');
  const location = panel.getByLabel('Inventory location');
  await location.selectOption('Demo South');
  const date = panel.getByLabel('Stock-count date');
  await date.fill('2026-06-14');
  const preview = panel.getByRole('button', { name: 'Preview counts' });
  await preview.press('Enter');
  const take = panel
    .locator('details')
    .filter({ has: page.locator('summary').filter({ hasText: 'Physical stock take' }) });
  await take.locator('summary').press('Enter');
  const stock = take.getByLabel('STOCK · Physical quantity');
  const returns = take.getByLabel('RETURNS · Physical quantity');
  await expect(take).toContainText('Still to count or correct · 2 / 2');
  await take.getByRole('button', { name: 'Recount differences' }).press('Enter');
  await expect(take).toContainText('No rows in this selection');
  await take.getByRole('button', { name: 'Show all count rows' }).press('Enter');
  await stock.fill('420');
  await take.getByRole('button', { name: 'Show items to count' }).press('Enter');
  await expect(stock).toHaveCount(0);
  await returns.fill('0');
  await expect(returns).toBeFocused();
  await expect(take).toContainText('Counted zero');
  await expect(take).toContainText('0 − (4) = −4');
  await take.getByRole('button', { name: 'Recount differences' }).press('Enter');
  await expect(returns).toHaveValue('0');
  const saved = page.waitForEvent('download');
  await take.getByRole('button', { name: 'Download all count rows' }).press('Enter');
  const file = await readFile(await (await saved).path(), 'utf8');
  expect(file).toContain('STOCK,2,420,420,0,counted');
  expect(file).toContain('RETURNS,3,4,0,-4,counted_zero');
  await returns.fill('4.5');
  await expect(returns).toHaveAttribute('aria-invalid', 'true');
  await expect(take).not.toContainText('−4');
  await returns.fill('4');
  await expect(take).toContainText('Recount differences (0)');
  await take.getByRole('button', { name: 'Show all count rows' }).click();
  await expect(stock).toHaveValue('420');
  await expect(
    panel.getByRole('table').getByRole('row').filter({ hasText: 'RETURNS' }).getByRole('cell'),
  ).toHaveText(['4', '0']);
  await date.fill('2026-06-15');
  await expect(take).toHaveCount(0);
  await preview.press('Enter');
  await take.locator('summary').press('Enter');
  await expect(stock).toHaveValue('');
  await stock.fill('1');
  await location.selectOption('Demo North');
  await preview.press('Enter');
  await take.locator('summary').press('Enter');
  await expect(stock).toHaveValue('');
  await expect(returns).toHaveCount(0);
  await expect(page.getByText('8 matched weekly rows')).toBeVisible();
});

test('a count belongs to the exact location value even when the label contains two spaces', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  const panel = page.getByRole('region', { name: 'Shopify inventory preview' });
  const input = panel.locator('input[type=file]');
  const csv = 'SKU,Location,On hand (current),Available (not editable)\nSTOCK,Demo  North,9,9';
  const upload = (data: string) =>
    input.setInputFiles({ name: 'same.csv', mimeType: 'text/csv', buffer: Buffer.from(data) });
  await upload(csv + '\nSTOCK,Demo North,1,1');
  await expect(panel.getByRole('alert')).toContainText('Ambiguous location spelling on row 3');
  await upload(csv);
  await panel.getByLabel('Inventory location').selectOption({ value: 'Demo  North' });
  await panel.getByLabel('Stock-count date').fill('2026-06-14');
  await panel.getByRole('button', { name: 'Preview counts' }).click();
  await expect(panel.getByRole('table').getByRole('cell')).toHaveText(['9', '9']);
});
