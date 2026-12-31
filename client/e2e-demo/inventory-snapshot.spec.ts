import { expect, test } from '@playwright/test';

test('preview isolates a selected count date and location without changing weekly data', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  const panel = page.getByRole('region', { name: 'Shopify inventory preview' });
  await panel.getByRole('button', { name: 'Use sample inventory' }).click();
  const preview = panel.getByRole('button', { name: 'Preview counts' });
  await expect(preview).toBeDisabled();
  await panel.getByLabel('Inventory location').selectOption('Demo North');
  await expect(preview).toBeDisabled();
  await panel.getByLabel('Stock-count date').fill('2026-06-14');
  await preview.click();
  const values = panel.getByRole('row').last().getByRole('cell');
  await expect(values).toHaveText(['8', '5']);
  await panel.getByLabel('Inventory location').selectOption('Demo South');
  await expect(panel.getByRole('table')).toHaveCount(0);
  await preview.click();
  await expect(values).toHaveText(['2', '1']);
  await expect(panel.getByRole('table')).toHaveAccessibleName('Demo South · 2026-06-14');
  await expect(page.getByText('8 matched weekly rows')).toBeVisible();
  await page.getByRole('button', { name: 'Reset demo' }).click();
  await expect(panel.getByRole('table')).toHaveCount(0);
});
test('zero counts survive and invalid selected rows reject the whole snapshot', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  const panel = page.getByRole('region', { name: 'Shopify inventory preview' });
  const header = 'SKU,Location,On hand (current),Available (not editable)\n';
  const cases = [
    ['STOCK,North,0,0', ''],
    ['STOCK,North,1,', 'available count'],
    ['STOCK,North,,1', 'on-hand count'],
    ['STOCK,North,0,0\nSTOCK,North,1,1', 'Duplicate SKU'],
    ['STOCK,North,0,0\nX,North,1,1', 'no matching demo SKU'],
    [',North,1,1', 'Missing SKU'],
  ];
  for (const [body, error] of cases) {
    await panel.getByLabel('Synthetic All states CSV').setInputFiles({
      name: 'invented.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from(header + body),
    });
    await panel.getByLabel('Inventory location').selectOption('North');
    await panel.getByLabel('Stock-count date').fill('2026-06-14');
    await panel.getByRole('button', { name: 'Preview counts' }).click();
    if (error) {
      await expect(panel.getByRole('alert')).toContainText(error);
      await expect(panel.getByRole('table')).toHaveCount(0);
    } else await expect(panel.getByRole('row').last().getByRole('cell')).toHaveText(['0', '0']);
  }
  await expect(page.getByText('8 matched weekly rows')).toBeVisible();
});

test('stock check distinguishes zero, negative and inconsistent availability with exact gaps', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  const panel = page.getByRole('region', { name: 'Shopify inventory preview' });
  const csv =
    'SKU,Location,On hand (current),Available (not editable)\nSTOCK,North,28,12\n\nRETURNS,North,4,0\nCONTROL,North,9007199254740991,-2\nUNKNOWN,North,2,3';
  await panel
    .locator('input[type=file]')
    .setInputFiles({ name: 'stock.csv', mimeType: 'text/csv', buffer: Buffer.from(csv) });
  await panel.locator('select').selectOption('North');
  await panel.locator('input[type=date]').fill('2026-06-14');
  await panel.getByRole('button', { name: 'Preview counts' }).click();
  const checks = panel.getByRole('region', { name: 'Check before selling' });
  await expect(checks).toContainText('On hand − available · 16');
  await expect(checks).toContainText('RETURNS · CSV Line 4');
  await expect(checks).toContainText('none available');
  await expect(checks).toContainText('Negative availability');
  await expect(checks).toContainText('9007199254740993');
  await expect(checks).toContainText('Available exceeds on hand');
});
