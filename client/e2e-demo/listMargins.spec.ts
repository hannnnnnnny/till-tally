import { test, expect } from '@playwright/test';
test('shortlist by undiscounted gross margin and check a cost ceiling without writing a cost', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  await page.locator('summary').filter({ hasText: 'Check a planned discount' }).press('Enter');
  const open = page.locator('summary').filter({ hasText: 'Compare list margins' });
  await open.press('Enter');
  const panel = open.locator('..');
  const rows = panel.getByRole('listitem');
  const goal = panel.getByRole('textbox');
  await goal.fill('65');
  await page.getByRole('button', { name: 'Use sample prices' }).click();
  await expect(goal).toBeVisible();
  await expect(goal).toHaveValue('65');
  await goal.fill('40');
  await page.getByLabel('Unit price · STOCK').fill('30');
  await page.getByLabel('Unit cost · STOCK').fill('18');
  await page.getByLabel('Unit price · UNKNOWN').fill('40');
  await expect(rows.first()).toContainText('RETURNS');
  await expect(rows.filter({ hasText: 'STOCK' })).toContainText('Cost ceiling $18.00');
  await expect(rows.filter({ hasText: 'UNKNOWN' })).toContainText('Cost ceiling $24.00');
  await panel.getByRole('checkbox').check();
  await expect(rows).toHaveCount(2);
  await goal.fill('60');
  await expect(rows).toHaveCount(1);
  await panel.getByRole('checkbox').uncheck();
  await expect(rows.filter({ hasText: 'UNKNOWN' })).toContainText('Cost ceiling $16.00');
  await expect(page.getByLabel('Unit cost · UNKNOWN')).toHaveValue('');
  await page.getByLabel('Discount (%)').fill('100');
  await expect(rows.filter({ hasText: 'STOCK' })).toContainText('Cost ceiling $12.00');
  await goal.fill('100.01');
  await expect(rows).toHaveCount(0);
  await expect(panel.getByRole('alert')).toBeVisible();
  await page.getByRole('button', { name: 'Clear scenario' }).click();
  await open.press('Enter');
  await expect(goal).toHaveValue('40');
});
