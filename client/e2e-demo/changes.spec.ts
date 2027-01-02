import { test, expect } from '@playwright/test';
test('compare observed changes by SKU and site even when the columns and rows move', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  const open = page.getByText('Available by location', { exact: true });
  await open.press('Enter');
  const panel = page.locator('details').filter({ has: open });
  const load = async (name: string, date: string) => {
    await panel.locator('input[type=file]').setInputFiles('sample-data/shopify/' + name + '.csv');
    for (const site of ['Demo North', 'Demo South'])
      await panel.getByLabel(site, { exact: true }).check();
    await panel.getByLabel('Snapshot date').fill(date);
    await panel.getByRole('button', { name: 'Check selected locations' }).press('Enter');
  };
  await load('change-start', '2026-06-14');
  await panel.getByRole('button', { name: 'Keep for comparison' }).press('Enter');
  await load('change-end', '2026-06-21');
  const block = panel.getByRole('region', { name: 'Availability changes' });
  const filter = block.getByRole('combobox');
  const rows = block.getByRole('listitem');
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText('STOCK · Demo North');
  await expect(rows.first()).toContainText('2 → 1');
  await expect(rows.first()).toContainText('CSV Line 2 → 3');
  await filter.selectOption('back');
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText('STOCK · Demo South');
  await expect(rows.first()).toContainText('0 → 1');
  await filter.selectOption('verify');
  await expect(rows).toHaveCount(3);
  await expect(block).toContainText('Not stocked');
  await block.getByRole('textbox').fill('-1');
  await expect(rows).toHaveCount(0);
  await panel.getByLabel('Demo South', { exact: true }).uncheck();
  await panel.getByRole('button', { name: 'Check selected locations' }).press('Enter');
  await expect(block).toContainText('Select exactly the same locations');
  await panel.getByRole('button', { name: 'Forget comparison' }).press('Enter');
  await expect(block).not.toContainText('2026-06-14');
  await expect(page.getByText('8 matched weekly rows')).toBeVisible();
});
