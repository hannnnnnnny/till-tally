import { expect, test } from '@playwright/test';

const file = 'sample-data/shopify/pickup-check.csv';
for (const [lang, compare, show, quantity, gap, matches] of [
  [
    'en',
    'Compare locations',
    'Preview counts',
    'Pickup quantity at one location',
    'Smallest verified gap',
    'Locations with enough reported units',
  ],
  ['zh-CN', '对比各地点', '预览盘点数', '单店自提数量', '已核实的最小缺口', '上报数量足够的地点'],
  [
    'ko',
    '지점별 비교',
    '실사 수량 미리보기',
    '한 지점에서 수령할 수량',
    '확인된 최소 부족 수량',
    '보고된 수량이 충분한 지점',
  ],
  [
    'ja',
    '拠点別に比較',
    '棚卸数を確認',
    '1拠点での受取希望数',
    '確認できた最小の不足数',
    '報告数が希望数を満たす拠点',
  ],
]) {
  test(
    'single-site pickup check keeps requested units and feedback accessible in ' + lang,
    async ({ page }) => {
      await page.addInitScript((value) => localStorage.setItem('tilltally.language', value), lang);
      await page.goto('/#/exceptions');
      await page.locator('input[type=file]').nth(1).setInputFiles(file);
      const site = page
        .locator('select')
        .filter({ has: page.locator('option', { hasText: 'Demo A' }) });
      await site.selectOption('Demo A');
      await page.locator('input[type=date]').first().fill('2026-06-14');
      const preview = page.getByRole('button', { name: show, exact: true });
      await preview.press('Enter');
      const open = page.getByText(compare + ' · STOCK', { exact: true });
      await open.press('Enter');
      const field = page.getByRole('textbox', { name: quantity + ' · STOCK' });
      await expect(field).toBeVisible();
      await page.keyboard.press('Tab');
      await expect(field).toBeFocused();
      await field.fill('9');
      await expect(field).toHaveAccessibleDescription(new RegExp(gap + ' · 1 — Demo A'));
      await field.fill('8');
      await expect(field).toHaveAccessibleDescription(new RegExp(matches + ' — Demo A'));
      await field.fill('1.5');
      await expect(field).toHaveAttribute('aria-invalid', 'true');
      await expect(field).toHaveAccessibleDescription(/9007199254740991/);
      await expect(page.getByText(matches, { exact: false })).toHaveCount(0);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      ).toBeTruthy();
      await site.selectOption('Demo B');
      await preview.press('Enter');
      await open.press('Enter');
      await expect(field).toHaveValue('');
    },
  );
}

test('one exported location can check pickup without pooling, adding incoming, or accepting an imbalance', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  const panel = page.getByRole('region', { name: 'Shopify inventory preview' });
  const header =
    'SKU,Location,On hand (current),Available (not editable),Committed (not editable),Unavailable (not editable),Incoming (not editable)\n';
  for (const held of [3, 4]) {
    await panel.locator('input[type=file]').setInputFiles({
      name: 'one.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from(header + 'STOCK,North,12,8,' + held + ',1,20'),
    });
    await panel.getByLabel('Inventory location').selectOption('North');
    await panel.getByLabel('Stock-count date').fill('2026-06-14');
    await panel.getByRole('button', { name: 'Preview counts' }).click();
    await panel.getByText('Check pickup quantity · STOCK').click();
    const field = panel.getByRole('textbox', { name: 'Pickup quantity at one location · STOCK' });
    await expect(field).toHaveValue('');
    await field.fill('9');
    await expect(panel).toContainText(held === 3 ? 'Short by 1' : 'Verify counts first');
    await field.fill('8');
    await expect(panel).toContainText(
      held === 3 ? 'Enough reported available units' : 'No confirmed match',
    );
    await expect(page.getByText('8 matched weekly rows')).toBeVisible();
    await expect(panel).not.toContainText('Reported totals for 1 locations');
  }
});

test('an item available elsewhere cannot cover a split pickup and source lines follow the requested items', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  const panel = page.getByRole('region', { name: 'Shopify inventory preview' });
  await panel.locator('input[type=file]').setInputFiles('sample-data/shopify/pickup-together.csv');
  await panel.getByLabel('Inventory location').selectOption('Demo A');
  await panel.getByLabel('Stock-count date').fill('2026-06-14');
  await panel.getByRole('button', { name: 'Preview counts' }).click();
  for (const sku of ['STOCK', 'CONTROL']) {
    await panel.getByText('Compare locations · ' + sku).press('Enter');
    await panel.getByLabel('Pickup quantity at one location · ' + sku).fill('1');
  }
  await panel.getByText('Check items together').press('Enter');
  const sites = panel.getByRole('list', { name: 'Review locations and shortfalls' });
  await expect(panel).toContainText('No location reports enough for all items.');
  await expect(sites.locator('li').first()).toContainText('CONTROL · Requested units 1');
  await expect(sites.locator('li').first()).toContainText('Available to sell 0 · CSV Line 3');
  await expect(sites.locator('li').last()).toContainText('Available to sell 0 · CSV Line 4');
  await expect(sites.getByText('Short by 1')).toHaveCount(2);
  await panel.getByLabel('STOCK · Requested units').fill('');
  await panel.getByLabel('RETURNS · Requested units').fill('2');
  await expect(sites.locator('li').last()).toContainText('All requested quantities covered');
  await expect(sites.locator('li').first()).toContainText('No row for this SKU');
  await panel.getByRole('button', { name: 'Clear requested quantities' }).click();
  await expect(sites).toHaveCount(0);
  await expect(panel.getByLabel('Pickup quantity at one location · CONTROL')).toHaveValue('');
  await expect(page.getByText('8 matched weekly rows', { exact: true })).toBeVisible();
});
