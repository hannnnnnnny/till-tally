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

for (const [language, sample, show, committed, incoming, matched] of [
  [
    'en',
    'Use sample inventory',
    'Preview counts',
    'Committed units',
    'Incoming units',
    'Counts match',
  ],
  ['zh-CN', '使用示例库存', '预览盘点数', '已分配数量', '在途数量', '数量相符'],
  ['ko', '샘플 재고 사용', '실사 수량 미리보기', '배정 수량', '입고 예정 수량', '수량 일치'],
  ['ja', 'サンプル在庫を使用', '棚卸数を確認', '引当済み', '入荷予定数', '数量一致'],
]) {
  test('inventory states stay scoped to one location in ' + language, async ({ page }) => {
    await page.addInitScript((lang) => localStorage.setItem('tilltally.language', lang), language);
    await page.goto('/#/exceptions');
    const use = page.getByRole('button', { name: sample });
    await use.press('Enter');
    const panel = page.locator('section').filter({ has: use }).last();
    const place = panel.getByRole('combobox', {
      name: { en: 'Inventory location', 'zh-CN': '库存地点', ko: '재고 위치', ja: '在庫拠点' }[
        language
      ],
    });
    await place.selectOption('Demo North');
    await panel.locator('input[type=date]').fill('2026-06-14');
    const preview = panel.getByRole('button', { name: show });
    await preview.press('Enter');
    await expect(panel).toContainText(committed + ' · 2');
    await expect(panel).toContainText('5 + 2 + 1 = 8');
    await expect(panel).toContainText(matched);
    await expect(panel).toContainText(incoming + ' · 10');
    const comparison = {
      en: 'Compare locations',
      'zh-CN': '对比各地点',
      ko: '지점별 비교',
      ja: '拠点別に比較',
    }[language];
    await panel.getByText(comparison + ' · STOCK').press('Enter');
    await expect(
      panel
        .locator('details')
        .filter({ has: page.getByText(comparison + ' · STOCK', { exact: true }) }),
    ).toContainText('Demo South');
    await expect(
      panel
        .locator('details')
        .filter({ has: page.getByText(comparison + ' · STOCK', { exact: true }) }),
    ).toContainText('· 10 /');
    await place.selectOption('Demo South');
    await expect(panel).not.toContainText(incoming + ' · 10');
    await preview.press('Enter');
    await expect(panel).toContainText(incoming + ' · 0');
    await expect(panel).toContainText('1 + 1 + 0 = 2');
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    ).toBeTruthy();
  });
}

test('unbalanced stock calls out the difference and a partial row never claims balance', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  const panel = page.getByRole('region', { name: 'Shopify inventory preview' });
  const csv =
    'SKU,Location,On hand (current),Available (not editable),Committed (not editable),Unavailable (not editable),Incoming (not editable)\nRETURNS,North,4,0,2,1,10\nSTOCK,North,28,12,14,,';
  const input = panel.locator('input[type=file]');
  const select = async (text: string) => {
    await input.setInputFiles({
      name: 'counts.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from(text),
    });
    await panel.locator('select').selectOption('North');
    await panel.locator('input[type=date]').fill('2026-06-14');
    await panel.getByRole('button', { name: 'Preview counts' }).click();
  };
  await select(csv.replace('14,,', '14,,1.2'));
  await expect(panel.getByRole('alert')).toContainText('Incoming (not editable) on CSV line 3');
  await expect(panel.getByRole('table')).toHaveCount(0);
  await select(csv);
  await expect(panel).toContainText('On hand minus the three states is 1');
  await expect(panel).toContainText('Include committed and unavailable');
  await expect(panel).toContainText('Incoming units · Unknown');
  await expect(panel).not.toContainText('Counts match');
  await expect(page.getByText('8 matched weekly rows')).toBeVisible();
});

test('compare the same SKU without losing the selected table or carrying it into another date', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  const panel = page.getByRole('region', { name: 'Shopify inventory preview' });
  await panel.getByRole('button', { name: 'Use sample inventory' }).click();
  await panel.locator('select').selectOption('Demo North');
  const date = panel.locator('input[type=date]');
  await date.fill('2026-06-14');
  await panel.getByRole('button', { name: 'Preview counts' }).press('Enter');
  await panel.getByText('Compare locations · STOCK').press('Enter');
  const details = panel
    .locator('details')
    .filter({ has: page.getByText('Compare locations · STOCK', { exact: true }) });
  await expect(details).toContainText('Demo South');
  await expect(details).toContainText('Reported totals for 2 locations in this file');
  await expect(details).toContainText('On hand (current) · 10 / Available to sell · 6');
  await expect(details).toContainText('Available to sell · 1');
  await expect(details).toContainText('CSV Line 3');
  await expect(panel.getByRole('table')).toHaveAccessibleName('Demo North · 2026-06-14');
  await date.fill('2026-06-15');
  await expect(details).toHaveCount(0);
});

test('negative locations come first even under a positive total and incomplete files withhold it', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  const panel = page.getByRole('region', { name: 'Shopify inventory preview' });
  const preview = async (body: string) => {
    const csv =
      'SKU,Location,On hand (current),Available (not editable)\nSTOCK,South,420,5\n' + body;
    await panel
      .locator('input[type=file]')
      .setInputFiles({ name: 'counts.csv', mimeType: 'text/csv', buffer: Buffer.from(csv) });
    await panel.locator('select').selectOption('South');
    await panel.locator('input[type=date]').fill('2026-06-14');
    await panel.getByRole('button', { name: 'Preview counts' }).click();
    await panel.getByText('Compare locations · STOCK').click();
  };
  const details = panel.locator('details').filter({ hasText: 'Compare locations · STOCK' });
  await preview('STOCK,North,4,-3');
  await expect(details).toContainText('On hand (current) · 424 / Available to sell · 2');
  await expect(details.locator('li').first()).toContainText('North');
  await expect(details.locator('li').first()).toContainText('Negative count');
  await preview('CONTROL,North,4,0\nSTOCK,East,2,1\nSTOCK,East,2,1');
  await expect(details).toContainText('No total.');
  await expect(details).toContainText('No row for this SKU');
  await expect(details).toContainText('Duplicate SKU');
  await expect(details).not.toContainText('424');
  await expect(panel.getByRole('table')).toHaveAccessibleName('South · 2026-06-14');
});

test('a malformed weekly handoff replaces old results only when explicitly opened', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  const panel = page.getByRole('region', { name: 'Shopify inventory preview' });
  await panel.getByRole('button', { name: 'Use sample inventory' }).click();
  await panel.locator('select').selectOption('Demo North');
  await panel.locator('input[type=date]').fill('2026-06-14');
  await panel.getByRole('button', { name: 'Preview counts' }).click();
  const weekly = page.getByLabel('Choose a synthetic or sanitized weekly CSV');
  await weekly.setInputFiles({
    name: 'broken.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from('SKU,Location,On hand (current),Available (not editable)\nSTOCK,,8,5'),
  });
  const open = page.getByRole('button', { name: 'Open Shopify inventory preview' });
  await expect(open).toBeVisible();
  await expect(panel.getByRole('table')).toBeVisible();
  await open.press('Enter');
  await expect(panel.getByRole('table')).toHaveCount(0);
  await expect(panel.getByRole('alert')).toContainText('Missing location on row 2');
  await expect(panel.locator('input[type=file]')).toBeFocused();
  await expect(page.getByText('8 matched weekly rows')).toBeVisible();
});
