import { test, expect } from '@playwright/test';
test('a zero stock row looks back without filling missing Sundays or borrowing future stock', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  const file = page.getByLabel('Choose a synthetic or sanitized weekly CSV');
  const apply = page.getByRole('button', { name: 'Apply weekly import' });
  const sheet = page.locator('details.stock-sheet');
  const summary = sheet.locator('summary');
  const stock = sheet.locator('section').filter({ hasText: 'STOCK' });
  await file.setInputFiles('sample-data/weekly-review/stock-sheet.csv');
  await apply.click();
  await summary.press('Enter');
  await expect(stock).toContainText('Latest positive week-end count · 2026-06-14 · 12');
  await expect(stock).toContainText('Starting sample · Line 2');
  for (const [day, qty] of [
    ['2026-07-05', '0'],
    ['2026-07-12', '8'],
  ]) {
    await file.setInputFiles({
      name: 'later.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from(
        `sku,week_end,shipped,returned,sales,refunds,cogs,on_hand,snapshot_date,lead_days\nSTOCK,${day},0,0,0,0,,${qty},${day},7`,
      ),
    });
    await apply.click();
    await summary.press('Enter');
    if (qty === '0') await expect(stock).toContainText('Zero counts / Sundays since then · 2 / 3');
    else await expect(stock).not.toContainText('Latest positive week-end count');
  }
  await page.getByLabel('Review week ending').selectOption('2026-06-21');
  await summary.press('Enter');
  await expect(stock).toContainText('2026-06-14 · 12');
  await expect(stock).not.toContainText('2026-07-12');
});
