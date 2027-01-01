import { test, expect } from '@playwright/test';
test('Available review separates assignment from zero, rejects duplicate rows and allows same-name retries', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  const panel = page
    .locator('details')
    .filter({ has: page.getByText('Available by location', { exact: true }) });
  await panel.locator('summary').press('Enter');
  const input = panel.locator('input[type=file]');
  const upload = (buffer: Buffer) =>
    input.setInputFiles({ name: 'same.csv', mimeType: 'text/csv', buffer });
  await upload(Buffer.from([255]));
  await expect(panel.getByRole('alert')).toContainText('UTF-8');
  await upload(Buffer.from('SKU,Demo North,Demo South\nSTOCK,3,2\n\nSTOCK,1,2'));
  await expect(panel.getByRole('alert')).toContainText('row 4');
  await upload(
    Buffer.from(
      'SKU,Demo North,Demo South\nSTOCK,Not stocked,0\nRETURNS,,-1\nCONTROL,3,4\nUNKNOWN,1.5,0',
    ),
  );
  const north = panel.getByLabel('Demo North');
  await north.check();
  await panel.getByLabel('Demo South').check();
  const show = panel.getByRole('button', { name: 'Check selected locations' });
  await expect(show).toBeDisabled();
  await panel.getByLabel('Snapshot date').fill('2026-06-14');
  await show.press('Enter');
  await expect(panel).toContainText('Available to sell · 7');
  const filter = panel.getByRole('combobox');
  await filter.selectOption('unassigned');
  await expect(panel.locator('section')).toHaveCount(1);
  await expect(panel.locator('section')).toContainText('STOCK · CSV Line 2');
  await expect(panel.locator('section')).not.toContainText('Demo South');
  await filter.selectOption('problem');
  await expect(panel.locator('section')).toHaveCount(2);
  await expect(panel).toContainText('Demo South · -1');
  await expect(panel).toContainText('Check a missing quantity');
  await expect(panel).toContainText('Invalid quantity');
  await expect(panel).not.toContainText('Available to sell · 7');
  await north.uncheck();
  await expect(filter).toHaveCount(0);
  await show.click();
  await filter.selectOption('unassigned');
  await expect(panel).toContainText('No matching cells');
  await expect(page.getByText('8 matched weekly rows')).toBeVisible();
  await panel.getByRole('button', { name: 'Use sample available quantities' }).click();
  await expect(north).not.toBeChecked();
  await expect(filter).toHaveCount(0);
});

test('handoff from All states waits for the user and reuses the same selected file', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  const inventory = page.getByRole('region', { name: 'Shopify inventory preview' });
  await inventory
    .locator('input[type=file]')
    .setInputFiles('sample-data/shopify/inventory-available.csv');
  const summary = page.getByText('Available by location', { exact: true });
  await expect(page.getByLabel('Demo South', { exact: true })).toHaveCount(0);
  await inventory
    .getByRole('button', { name: 'Open this file in Available by location' })
    .press('Enter');
  await expect(summary).toBeFocused();
  const panel = page.locator('details').filter({ has: summary });
  await panel.getByLabel('Demo South').check();
  await panel.getByLabel('Snapshot date').fill('2026-06-14');
  await panel.getByRole('button', { name: 'Check selected locations' }).press('Enter');
  await expect(panel).toContainText('Demo South · 1');
  await expect(panel).not.toContainText('Demo North · 5');
  await page.getByRole('button', { name: 'Reset demo', exact: true }).click();
  await expect(panel.getByRole('checkbox')).toHaveCount(0);
});
