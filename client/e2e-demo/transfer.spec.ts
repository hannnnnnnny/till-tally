import { readFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';
test('available transfer scenario protects source reserve and holds unresolved lines', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  const panel = page.getByRole('region', { name: 'Shopify inventory preview' });
  await panel
    .locator('input[type=file]')
    .first()
    .setInputFiles({
      name: 'pair.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from(
        (await readFile('sample-data/shopify/transfer.csv', 'utf8')).replaceAll(
          'Demo A',
          'Demo  A',
        ),
      ),
    });
  const destination = panel.getByLabel('Inventory location');
  await destination.selectOption('Demo B');
  await panel.getByLabel('Stock-count date').fill('2026-06-14');
  await panel.getByRole('button', { name: 'Preview counts' }).press('Enter');
  const open = panel.locator('summary').filter({ hasText: 'Check a transfer' });
  await open.press('Enter');
  const area = open.locator('..');
  await area.getByRole('combobox').selectOption('Demo  A');
  await area.getByLabel('Destination minimum').fill('5');
  await area.getByLabel('Destination maximum').fill('10');
  await area.getByLabel('Keep at source').fill('3');
  const lines = area.getByRole('listitem');
  await expect(lines).toHaveCount(4);
  await expect(lines.first()).toContainText('STOCK · Units to review · 5');
  await expect(lines.first()).toContainText('Short of maximum after transfer 2');
  await expect(lines.first()).toContainText('8 → 3');
  await expect(lines.first()).toContainText('3 → 8');
  await expect(lines.filter({ hasText: 'CONTROL' })).toContainText('At or above trigger');
  await expect(lines.filter({ hasText: 'Check both locations' })).toHaveCount(2);
  await area.getByLabel('Keep at source').fill('1');
  await expect(lines.first()).toContainText('Units to review · 7');
  await area.getByLabel('Keep at source').fill('-1');
  await expect(lines).toHaveCount(0);
  await destination.selectOption('Demo  A');
  await expect(open).toHaveCount(0);
  await expect(page.getByText('8 matched weekly rows')).toBeVisible();
});
