import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test('stock handoff follows the viewed week, including a partial import and earlier rows', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  const sheet = page.locator('details.stock-sheet');
  const open = sheet.locator('summary');
  await page
    .getByLabel('Choose a synthetic or sanitized weekly CSV')
    .setInputFiles('sample-data/weekly-review/stock-sheet.csv');
  await page.getByRole('button', { name: 'Apply weekly import' }).click();
  await expect(open).toContainText('2026-06-21');
  await open.press('Enter');
  await expect(sheet).toContainText('No row this week · CONTROL');
  await expect(sheet).toContainText('Net units shipped 3 · Net sales $0.00');
  await expect(sheet).toContainText('Zero on hand');
  await expect(sheet).toContainText('Verify missing count');
  const returns = sheet.locator('section').filter({ hasText: 'RETURNS' });
  await expect(returns).toContainText('Count from another date');
  await expect(returns).toContainText('−$20.01');
  const download = page.waitForEvent('download');
  await sheet.getByRole('button', { name: 'Download stock CSV' }).press('Enter');
  const csv = await download;
  expect(csv.suggestedFilename()).toBe('stock-2026-06-21.csv');
  expect(await readFile(await csv.path(), 'utf8')).toContain(
    'RETURNS,2026-06-21,1,3,-2,4,2026-06-19,other_date,10.02,30.03,-20.01,Session import,3,CONTROL',
  );
  await page.getByLabel('Review week ending').selectOption('2026-06-14');
  await expect(open).toContainText('Historical review');
  await open.press('Enter');
  await expect(sheet).toContainText('review deliveries');
  await expect(sheet).toContainText('Net units shipped 108 · Net sales $1,080.00');
  await expect(sheet).not.toContainText('2026-06-21');
  await page.evaluate(() => {
    window.print = () => {
      document.body.dataset.printed = 'true';
    };
  });
  await sheet.getByRole('button', { name: 'Print stock sheet' }).press('Enter');
  await expect(page.locator('body')).toHaveAttribute('data-printed', 'true');
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('main > :visible')).toHaveCount(1);
  await expect(sheet).toBeVisible();
  await expect(sheet.locator('button').first()).toBeHidden();
  const pdf = await page.pdf({ format: 'A4' });
  expect(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)).toHaveLength(1);
  await open.press('Enter');
  await expect(page.locator('header').first()).toBeVisible();
});
