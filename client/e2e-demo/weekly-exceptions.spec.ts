import { expect, test, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
const sample = 'client/public/samples/week-2026-06-21.csv';
async function upload(p: Page, content: string, name = 'weekly.csv') {
  const input = p.getByLabel('Choose a synthetic or sanitized weekly CSV');
  // Playwright can assign a file even while the native picker is disabled.
  await expect(input).toBeEnabled();
  await input.setInputFiles({ name, mimeType: 'text/csv', buffer: Buffer.from(content) });
}
test('guest can investigate exceptions and reuse a weekly mapping on mobile', async ({
  page,
  browser,
}) => {
  await page.goto('/#/exceptions');
  const queue = page.getByRole('region', { name: 'Prioritized exceptions' });
  const products = queue.getByRole('button');
  await expect(products).toHaveCount(3);
  await expect(products.nth(0)).toContainText('STOCK');
  await expect(products.nth(1)).toContainText('RETURNS');
  await expect(products.nth(2)).toContainText('UNKNOWN');
  await expect(queue).not.toContainText('CONTROL');
  await products.first().focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'STOCK evidence' })).toBeVisible();
  await expect(queue).toContainText('3 estimated days of cover');
  await expect(queue).toContainText('stock cover falls about 4 days short');
  await expect(queue).toContainText('Check whether stock is on the way');
  await products.nth(1).click();
  await expect(queue).not.toContainText('stock cover falls');
  await expect(queue).toContainText('4 / 28');
  await products.nth(2).click();
  await expect(queue).toContainText('2026-06-14 · missing supplier lead time');
  await expect(queue).not.toContainText('stock cover falls');
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    ),
  ).toBeTruthy();
  const csv = (await readFile(sample, 'utf8')).replace('sku,', 'item_code,');
  await upload(page, csv);
  await page.getByRole('combobox', { name: 'sku', exact: true }).selectOption('item_code');
  await page.getByRole('button', { name: 'Apply weekly import' }).click();
  await expect(page.getByText('12 matched weekly rows')).toBeVisible();
  await expect(queue.getByRole('button')).toHaveCount(1);
  const next = csv.replaceAll('2026-06-21', '2026-06-28');
  await upload(page, next);
  await expect(page.getByRole('combobox', { name: 'sku', exact: true })).toHaveValue('item_code');
  await page.getByRole('button', { name: 'Apply weekly import' }).click();
  await expect(page.getByText('16 matched weekly rows')).toBeVisible();
  await upload(page, next);
  await page.getByRole('button', { name: 'Apply weekly import' }).click();
  await expect(page.getByRole('status')).toContainText('Duplicate');
  await upload(
    page,
    csv
      .replaceAll('2026-06-21', '2026-07-05')
      .replace('CONTROL,2026-07-05,28', 'CONTROL,2026-07-05,'),
  );
  await page.getByRole('button', { name: 'Apply weekly import' }).click();
  await expect(page.getByRole('status')).toContainText('shipped on row 5');
  await expect(page.getByText('16 matched weekly rows')).toBeVisible();
  const guest = await browser.newPage();
  await guest.goto(page.url());
  await expect(guest.getByText('8 matched weekly rows')).toBeVisible();
  await guest.close();
  await page.getByRole('button', { name: 'Reset demo' }).click();
  await expect(products).toHaveCount(3);
});

test('raw Shopify exports do not replace the synthetic weekly evidence', async ({ page }) => {
  await page.goto('/#/exceptions');
  for (const file of ['orders', 'inventory-available']) {
    await page
      .getByLabel('Choose a synthetic or sanitized weekly CSV')
      .setInputFiles('sample-data/shopify/' + file + '.csv');
    await expect(page.getByRole('button', { name: 'Apply weekly import' })).toBeDisabled();
    await expect(page.getByRole('status')).toContainText('Choose a column for');
    await expect(page.getByText('8 matched weekly rows')).toBeVisible();
  }
});

test('stock file selected for weekly metrics leads to the inventory preview', async ({ page }) => {
  await page.goto('/#/exceptions');
  const weekly = page.getByLabel('Choose a synthetic or sanitized weekly CSV');
  const stock = 'sample-data/shopify/inventory-all-states.csv';
  const queue = page.getByRole('region', { name: 'Prioritized exceptions' });
  await expect(page.getByText('8 matched weekly rows')).toBeVisible();
  const alerts = await queue.innerText();
  await weekly.setInputFiles(stock);
  await expect(page.getByRole('button', { name: 'Apply weekly import' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Open Shopify inventory preview' }).click();
  await expect(page.getByLabel('Inventory location')).toBeFocused();
  await expect(page.getByRole('button', { name: 'Open Shopify inventory preview' })).toHaveCount(0);
  await page.getByLabel('Inventory location').selectOption('Demo North');
  await page.getByLabel('Stock-count date').fill('2026-06-14');
  await page.getByRole('button', { name: 'Preview counts' }).click();
  await expect(page.getByRole('row', { name: 'STOCK 8 5' })).toBeVisible();
  await expect(page.getByText('8 matched weekly rows')).toBeVisible();
  expect(await queue.innerText()).toEqual(alerts);
  await weekly.setInputFiles(sample);
  await page.getByRole('button', { name: 'Apply weekly import' }).click();
  await expect(page.getByText('12 matched weekly rows')).toBeVisible();
});

test('guest checks weekly profit evidence and reuses the mapping', async ({ page }) => {
  await page.goto('/#/exceptions');
  const brief = page.getByRole('region', { name: 'Weekly Business Brief' });
  await expect(brief).toContainText('−$40.00');
  await expect(brief).toContainText('−$20.00');
  await brief.getByRole('button', { name: 'Open RETURNS gross profit evidence' }).click();
  await expect(brief.getByRole('region', { name: 'RETURNS profit evidence' })).toBeFocused();
  await page.getByRole('button', { name: /^STOCK · Stock cover/ }).click();
  await expect(page.getByRole('heading', { name: 'STOCK evidence' })).toBeVisible();
  const csv = (await readFile(sample, 'utf8')).replace('sku,', 'item_code,');
  const apply = page.getByRole('button', { name: 'Apply weekly import' });
  await upload(page, csv);
  await page.getByRole('combobox', { name: 'sku', exact: true }).selectOption('item_code');
  await apply.click();
  await expect(brief).toContainText('Net sales rose but gross profit fell');
  await expect(brief).toContainText('+$40.00');
  await expect(brief).toContainText('−$55.00');
  await expect(brief.getByRole('article').filter({ hasText: 'Check net COGS' })).toContainText(
    /Contribution to profit\s*−\$26\.00/,
  );
  await brief.getByRole('button', { name: 'Open STOCK gross profit evidence' }).click();
  await expect(brief.getByRole('region', { name: 'STOCK profit evidence' })).toBeFocused();
  await expect(brief.getByRole('region', { name: 'STOCK profit evidence' })).toContainText(
    'STOCK · Gross profit change −$26.00',
  );
  const next = csv.replaceAll('2026-06-21', '2026-06-28');
  await upload(page, next);
  await apply.click();
  await expect(brief).toContainText('Overall gross profit was unchanged.');
  await upload(page, next.replaceAll('2026-06-28', '2026-07-05').replace(',166,', ',,'));
  await apply.click();
  await expect(brief).toContainText('Check net COGS in these CSV rows');
  await expect(brief).toContainText('$1,120.00 → $1,120.00');
  await expect(brief.getByRole('heading', { name: 'Product follow-up' })).toHaveCount(0);
  await expect(brief.getByRole('button', { name: /gross profit evidence/ })).toHaveCount(0);
});

test('profit evidence follows the largest decline even without a SKU alert', async ({ page }) => {
  await page.goto('/#/exceptions');
  const brief = page.getByRole('region', { name: 'Weekly Business Brief' });
  const queue = page.getByRole('region', { name: 'Prioritized exceptions' });
  const header = 'sku,week_end,shipped,returned,sales,refunds,cogs,on_hand,snapshot_date,lead_days';
  for (const week of ['2026-06-21', '2026-06-28']) {
    const latest = week === '2026-06-28';
    await upload(
      page,
      [
        header,
        `STOCK,${week},28,0,500,0,375,12,${week},7`,
        `RETURNS,${week},28,0,${latest ? '530,80,376' : '500,0,375'},40,${week},7`,
        `UNKNOWN,${week},28,0,500,0,375,40,${week},`,
        `CONTROL,${week},28,0,${latest ? '600,0,495' : '500,0,375'},40,${week},7`,
      ].join('\n'),
    );
    await page.getByRole('button', { name: 'Apply weekly import' }).click();
  }
  await expect(brief).toContainText('+$50.00');
  await expect(brief).toContainText('−$71.00');
  await expect(brief).toContainText('$500.00 → $429.00');
  await expect(brief.getByRole('article').filter({ hasText: 'Check refunds' })).toContainText(
    /Contribution to profit\s*−\$80\.00/,
  );
  await expect(queue).not.toContainText('RETURNS');
  await brief.getByRole('button', { name: 'Open RETURNS gross profit evidence' }).press('Enter');
  const rows = brief.getByRole('region', { name: 'RETURNS profit evidence' });
  await expect(rows).toBeFocused();
  await expect(rows).toContainText('−$51.00');
  await expect(rows.getByLabel('Signed product contributions').locator('dl > div')).toHaveText([
    /discounted sales\s*\+\$30\.00/,
    /refunds\s*−\$80\.00/,
    /net COGS\s*−\$1\.00/,
  ]);
  await expect(
    rows.getByRole('group', { name: 'Compared weeks' }).getByText('CSV row 3'),
  ).toHaveCount(2);
  const first = queue.getByRole('button').first();
  await expect(first).toContainText('STOCK');
  await first.press('Enter');
  await expect(queue.getByRole('heading', { name: 'STOCK evidence' })).toBeVisible();
});

async function checkProductFollowUp(page: Page, latestStock: number) {
  await page.goto('/#/exceptions');
  const brief = page.getByRole('region', { name: 'Weekly Business Brief' });
  const header = 'sku,week_end,shipped,returned,sales,refunds,cogs,on_hand,snapshot_date,lead_days';
  for (const week of ['2026-06-21', '2026-06-28']) {
    const latest = week === '2026-06-28';
    await upload(
      page,
      [
        header,
        `STOCK,${week},28,0,500,0,375,40,${week},7`,
        `RETURNS,${week},28,0,500,0,${latest ? 450 : 375},${latest ? latestStock : 40},${week},7`,
        `UNKNOWN,${week},28,0,500,0,375,40,${week},7`,
        `CONTROL,${week},28,0,${latest ? '650,0,395' : '500,0,375'},40,${week},7`,
      ].join('\n'),
    );
    await page.getByRole('button', { name: 'Apply weekly import' }).click();
  }
  await expect(brief).toContainText('+$150.00');
  await expect(brief).toContainText('+$55.00');
  await expect(brief).toContainText('Overall gross profit rose.');
  await expect(brief).not.toContainText('No profit decline');
  await expect(brief.getByRole('heading', { name: 'Product follow-up' })).toBeVisible();
  await expect(
    brief
      .getByRole('article')
      .filter({ hasText: 'RETURNS' })
      .getByText(/Gross profit change.*−\$75\.00/),
  ).toBeVisible();
  await expect(brief.getByRole('article').filter({ hasText: 'Check net COGS' })).toContainText(
    /Contribution to profit\s*−\$75\.00/,
  );
  await brief.getByRole('button', { name: 'Open RETURNS gross profit evidence' }).press('Enter');
  const evidence = brief.getByRole('region', { name: 'RETURNS profit evidence' });
  await expect(evidence).toBeFocused();
  await expect(evidence).toContainText('Net cost of goods $375.00 → $450.00');

  return { brief, header };
}

test('overall profit can rise while a product needs follow-up', async ({ page }) => {
  const { brief, header } = await checkProductFollowUp(page, 40);
  await upload(page, header + '\nRETURNS,2026-07-05,28,0,500,0,510,40,2026-07-05,7');
  await page.getByRole('button', { name: 'Apply weekly import' }).click();
  await expect(brief).toContainText('Matched only · 1/4 SKUs');
  await expect(brief).toContainText('Partial comparison');
  await expect(brief).not.toContainText('Overall gross profit');
  await expect(brief.getByRole('heading', { name: 'Product follow-up' })).toHaveCount(0);
  await expect(brief.getByRole('button', { name: /gross profit evidence/ })).toHaveCount(0);
});

test('urgent stock keeps the same product follow-up and separate stock evidence', async ({
  page,
}) => {
  await checkProductFollowUp(page, 12);
  const queue = page.getByRole('region', { name: 'Prioritized exceptions' });
  const first = queue.getByRole('button').first();
  await expect(first).toContainText('RETURNS · Stock cover');
  await first.press('Enter');
  const evidence = queue.getByRole('region', { name: 'RETURNS evidence' });
  await expect(evidence).toContainText('Stock cover · red');
  await expect(evidence).toContainText('3 estimated days of cover. Supplier lead time is 7 days');
  await expect(evidence).toContainText('Gross margin decline · yellow');
});

type GuestRow = [sku: string, sales: number, cost: number | null, stock?: number, refunds?: number];
const usual: GuestRow[] = ['STOCK', 'RETURNS', 'UNKNOWN', 'CONTROL'].map((sku) => [sku, 500, 375]);

async function applyWeek(page: Page, day: string, rows: GuestRow[]) {
  await submitRows(page, day, rows);
  await expect(page.getByRole('status')).toContainText('Imported');
}
async function submitRows(page: Page, day: string, rows: GuestRow[]) {
  const week = '2026-' + day;
  await upload(
    page,
    [
      'sku,week_end,shipped,returned,sales,refunds,cogs,on_hand,snapshot_date,lead_days',
      ...rows.map(([sku, sales, cost, stock = 40, refunds = 0]) =>
        [sku, week, 28, 0, sales, refunds, cost, stock, week, 7].join(','),
      ),
    ].join('\n'),
  );
  await page.getByRole('button', { name: 'Apply weekly import' }).click();
}

test('a smaller qualifying loss keeps its own evidence below the largest loss', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  await applyWeek(page, '06-21', [['STOCK', 1000, 750], ...usual.slice(1)]);
  await applyWeek(page, '06-28', [
    ['STOCK', 600, 450],
    ['RETURNS', 500, 450],
    usual[2],
    ['CONTROL', 1300, 850],
  ]);
  const brief = page.getByRole('region', { name: 'Weekly Business Brief' });
  await expect(brief).toContainText('$2,500.00 → $2,900.00');
  await expect(brief).toContainText('$625.00 → $775.00');
  await expect(brief.getByRole('article').filter({ hasText: 'Check net COGS' })).toContainText(
    /Contribution to profit\s*−\$75\.00/,
  );
  await expect(brief).not.toContainText('RETURNS had the largest gross profit decline');
  await brief.getByRole('button', { name: 'Open RETURNS gross profit evidence' }).press('Enter');
  const target = brief.getByRole('region', { name: 'RETURNS profit evidence' });
  await expect(target).toBeFocused();
  await expect(target).toContainText('Net cost of goods $375.00 → $450.00');
  await expect(target).toContainText(/net COGS\s*−\$75\.00/);
  await brief.getByText('Compare SKUs and check the calculation').press('Enter');
  const first = brief.getByRole('row').nth(1);
  await expect(first).toContainText('STOCK');
  await expect(first).toContainText('−$100.00');
});

test('a material cost increase with flat sales has an auditable business check', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  await applyWeek(page, '06-21', usual);
  await applyWeek(
    page,
    '06-28',
    usual.map(([sku]) => [sku, 500, 400]),
  );
  const brief = page.getByRole('region', { name: 'Weekly Business Brief' });
  await expect(brief).toContainText('$500.00 → $400.00');
  await expect(brief).toContainText('Check net COGS (−$100.00)');
  await expect(brief).not.toContainText('Product follow-up');
  await brief.getByText('Check business totals', { exact: true }).press('Enter');
  await expect(brief.getByText('($0.00) + ($0.00) + (−$100.00) = −$100.00')).toBeVisible();
  await brief.getByText('Compare SKUs and check the calculation').press('Enter');
  await expect(brief.getByRole('rowgroup', { name: /weekly comparison/ })).toHaveCount(4);
});

test('a skipped week requests the immediately preceding Sunday and keeps latest totals', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  await applyWeek(page, '06-28', usual);
  const brief = page.getByRole('region', { name: 'Weekly Business Brief' });
  await expect(brief).toContainText('Import the week ending 2026-06-21');
  await expect(brief).not.toContainText('2026-06-14');
  await expect(brief).toContainText('Latest week only · 4/4 SKUs reported');
  await expect(brief.getByRole('definition')).toHaveText([
    'Latest week $2,000.00',
    'Latest week $500.00',
  ]);
  await expect(brief.getByRole('img')).toHaveCount(0);
  await expect(brief.getByRole('button', { name: /profit evidence/ })).toHaveCount(0);
});

test('disjoint weeks recover to a dated partial comparison as missing rows arrive', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  await applyWeek(page, '06-21', usual.slice(0, 2));
  await applyWeek(page, '06-28', usual.slice(2));
  const brief = page.getByRole('region', { name: 'Weekly Business Brief' });
  await expect(brief).toContainText('Both weeks have rows but no SKUs in common');
  await expect(brief).toContainText('Add rows for 2026-06-21 · UNKNOWN, CONTROL.');
  await expect(brief).toContainText('Add rows for 2026-06-28 · STOCK, RETURNS.');
  await applyWeek(page, '06-28', [usual[1]]);
  await applyWeek(page, '06-21', [usual[2]]);
  await expect(brief).toContainText('Matched only · 2/4 SKUs');
  await expect(brief).toContainText('Add rows for 2026-06-21 · CONTROL');
  await expect(brief).toContainText('Add rows for 2026-06-28 · STOCK');
  await expect(brief).toContainText('$250.00 → $250.00');
  await expect(brief).not.toContainText('Overall gross profit');
});

test('missing costs identify each affected file and row without flagging zero', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  await applyWeek(page, '06-21', [
    ['STOCK', 500, null],
    usual[1],
    ['UNKNOWN', 500, null],
    ['CONTROL', 500, 0],
  ]);
  await applyWeek(page, '06-28', [
    usual[0],
    ['RETURNS', 500, null],
    ['UNKNOWN', 500, null],
    ['CONTROL', 500, 0],
  ]);
  const brief = page.getByRole('region', { name: 'Weekly Business Brief' });
  await expect(brief).toContainText('Unavailable');
  await expect(brief.getByRole('listitem')).toHaveCount(4);
  for (const line of [
    'STOCK · Earlier 2026-06-21 · row 2',
    'RETURNS · Latest 2026-06-28 · row 3',
    'UNKNOWN · Earlier 2026-06-21 · row 4',
    'UNKNOWN · Latest 2026-06-28 · row 4',
  ]) {
    await expect(brief.getByText(line)).toBeVisible();
  }
  await expect(brief).not.toContainText('follow-up');
});

test('queue counts use one priority per SKU and distinguish data gaps from all normal', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  const queue = page.getByRole('region', { name: 'Prioritized exceptions' });
  await expect(queue).toContainText('3 products · Stock risk 1 · Warnings 1 · Data gaps 1');
  await page.getByLabel('Choose a synthetic or sanitized weekly CSV').setInputFiles(sample);
  await page.getByRole('button', { name: 'Apply weekly import' }).click();
  await expect(queue).toContainText('1 product · Stock risk 0 · Warnings 0 · Data gaps 1');
  await applyWeek(
    page,
    '06-28',
    usual.map(([sku]) => [sku, 500, 250]),
  );
  await expect(queue).toContainText('No alerts or data gaps among assessed products');
  await expect(queue.getByRole('button')).toHaveCount(0);
});

test('opening a stock risk belongs to that week even if the same SKU is red next week', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  const queue = page.getByRole('region', { name: 'Prioritized exceptions' });
  const stock = queue.getByRole('button', { name: /STOCK · Stock cover/ });
  await stock.press('Space');
  await expect(stock).toHaveAttribute('aria-expanded', 'true');
  await applyWeek(page, '06-21', [['STOCK', 500, 400, 12], ...usual.slice(1)]);
  await expect(stock).toHaveAttribute('aria-expanded', 'false');
  await expect(queue.getByRole('heading', { name: 'STOCK evidence' })).toHaveCount(0);
  await stock.press('Enter');
  await expect(queue).toContainText('Current week · 2026-06-21');
  await stock.press('Space');
  await expect(stock).toHaveAttribute('aria-expanded', 'false');
});

test('copy shares only the displayed period, verified changes and applicable check', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (text: string) => {
          document.body.dataset.copied = text;
        },
      },
    });
  });
  await page.goto('/#/exceptions');
  await applyWeek(page, '06-21', usual);
  await applyWeek(
    page,
    '06-28',
    usual.map(([sku]) => [sku, 500, 400]),
  );
  await expect(page.locator('body')).not.toHaveAttribute('data-copied', /.+/);
  await page.getByRole('button', { name: 'Copy weekly summary' }).press('Enter');
  await expect(page.getByText('Weekly summary copied.')).toBeVisible();
  expect(await page.locator('body').getAttribute('data-copied')).toBe(
    [
      'Comparison · 2026-06-21 → 2026-06-28 · 4/4 SKUs matched · UTC · USD · Synthetic demo',
      'Net sales change $0.00 · Gross profit change −$100.00',
      'Overall gross profit fell. Net sales did not increase.',
      'Business follow-up · Check net COGS (−$100.00).',
      'Provisional · Refunds count when recorded.',
    ].join('\n'),
  );
});

test('clipboard fallback is selectable and refreshed on another import', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', { value: undefined }),
  );
  await page.goto('/#/exceptions');
  const copy = page.getByRole('button', { name: 'Copy weekly summary' });
  await copy.click();
  const manual = page.getByRole('textbox', { name: 'Weekly summary' });
  await expect(manual).toHaveValue(/Product follow-up · RETURNS/);
  await manual.focus();
  expect(
    await manual.evaluate(
      (node: HTMLTextAreaElement) => node.selectionEnd - node.selectionStart === node.value.length,
    ),
  ).toBe(true);
  await applyWeek(page, '06-28', [['CONTROL', 500, null]]);
  await expect(manual).toHaveCount(0);
  await copy.click();
  await expect(manual).toHaveValue(/Import the week ending 2026-06-21/);
  await expect(manual).toHaveValue(/Latest week only · 1\/4 SKUs reported · 2026-06-28/);
  await expect(manual).toHaveValue(/Gross profit Unavailable/);
  await expect(manual).toHaveValue(/Check missing net COGS · CONTROL 2026-06-28 \(CSV row 2\)/);
  await expect(manual).not.toHaveValue(/change|follow-up|on_hand/);
});

test('the missing cost links to the start of the current CSV record after blank lines', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  const csv = (await readFile(sample, 'utf8'))
    .replace('RETURNS,', '\nRETURNS,')
    .replace(',165,', ',,');
  await upload(page, csv);
  await page.getByRole('button', { name: 'Apply weekly import' }).click();
  const brief = page.getByRole('region', { name: 'Weekly Business Brief' });
  await expect(brief).toContainText('RETURNS · Latest 2026-06-21 · row 4');
  await brief.getByText('Compare SKUs and check the calculation').press('Enter');
  await expect(brief.getByRole('rowgroup', { name: 'RETURNS weekly comparison' })).toContainText(
    'Rows 3 → 4',
  );
});

test('width and quote failures never commit a prefix of a weekly upload', async ({ page }) => {
  await page.goto('/#/exceptions');
  const csv = (await readFile(sample, 'utf8')).replace('RETURNS,', '\nRETURNS,');
  const apply = page.getByRole('button', { name: 'Apply weekly import' });
  for (const [broken, reason] of [
    [csv.replace(',165,', ','), 'Line 4 has 9 columns. Expected 10'],
    [csv.replace('RETURNS', '"RETURNS'), 'Unclosed quoted field in the record starting on line 4'],
  ]) {
    await upload(page, broken);
    await expect(page.getByRole('status')).toContainText(reason);
    await expect(apply).toHaveCount(0);
    await expect(page.getByText('8 matched weekly rows')).toBeVisible();
  }
});

async function submitWeekly(page: Page, csv: string) {
  await upload(page, csv, 'same.csv');
  await page.getByRole('button', { name: 'Apply weekly import' }).press('Enter');
}

test('weekly collisions distinguish identical retries, file duplicates and partial overlaps', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  const csv = await readFile(sample, 'utf8');
  const [header, stock, returns, unknown, control] = csv.trim().split('\n');
  const status = page.getByRole('status');
  await submitWeekly(page, csv);
  await submitWeekly(
    page,
    [header, control, unknown, returns, '', stock.replace('166', '166.00')].join('\n'),
  );
  await expect(status).toContainText(
    'Duplicate week 2026-06-21. All 4 rows match the saved values. Nothing changed.',
  );
  await submitWeekly(page, [header, stock, '', stock].join('\n'));
  await expect(status).toContainText(
    'Duplicate STOCK for 2026-06-21 in this file on lines 2 and 4',
  );
  await submitWeekly(page, [header, '', stock].join('\n'));
  await expect(status).toContainText(
    'STOCK for 2026-06-21 on incoming line 3 matches a saved key from line 2',
  );
  await expect(page.getByRole('button', { name: /Confirm replacement/ })).toHaveCount(0);
  await expect(page.getByText('12 matched weekly rows')).toBeVisible();
});

test('a correction requires confirmation and changes only its own week', async ({ page }) => {
  await page.goto('/#/exceptions');
  const csv = await readFile(sample, 'utf8');
  const corrected = csv.replace(',165,', ',175,');
  await submitWeekly(page, csv);
  await submitWeekly(page, csv.replaceAll('06-21', '06-28'));
  const brief = page.getByRole('region', { name: 'Weekly Business Brief' });
  const confirm = page.getByRole('button', { name: 'Confirm replacement for 2026-06-21' });
  const before = await brief.innerText();
  await submitWeekly(page, corrected);
  await expect(page.getByRole('region', { name: 'Review weekly correction' })).toContainText(
    'RETURNS · cogs · saved line 3 (165) → incoming line 3 (175)',
  );
  await page.getByRole('button', { name: 'Cancel correction' }).press('Enter');
  expect(await brief.innerText()).toBe(before);
  await submitWeekly(page, corrected);
  await upload(page, csv.replace(',165,', ','), 'same.csv');
  await expect(page.getByRole('status')).toContainText('Expected 10');
  await expect(confirm).toHaveCount(0);
  expect(await brief.innerText()).toBe(before);
  await submitWeekly(page, corrected);
  await confirm.press('Enter');
  await expect(page.getByText('16 matched weekly rows')).toBeVisible();
  await brief.getByText('Compare SKUs and check the calculation').press('Enter');
  await expect(brief.getByRole('rowgroup', { name: 'RETURNS weekly comparison' })).toContainText(
    'Net cost of goods $175.00 → $165.00',
  );
});

test('rejecting the next CSV keeps both open weekly evidence and a stock preview', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  const csv = await readFile(sample, 'utf8');
  await submitWeekly(page, csv);
  const brief = page.getByRole('region', { name: 'Weekly Business Brief' });
  await brief.getByRole('button', { name: 'Open STOCK gross profit evidence' }).press('Enter');
  const queue = page.getByRole('region', { name: 'Prioritized exceptions' });
  await queue.getByRole('button').first().press('Enter');
  const panel = page.getByRole('region', { name: 'Shopify inventory preview' });
  await panel.getByRole('button', { name: 'Use sample inventory' }).click();
  await panel.getByLabel('Inventory location').selectOption('Demo North');
  await panel.getByLabel('Stock-count date').fill('2026-06-14');
  await panel.getByRole('button', { name: 'Preview counts' }).click();
  await upload(page, csv.replaceAll('06-21', '06-28').replace(',165,', ','));
  await expect(page.getByText(/Not imported.*Weekly history is unchanged/)).toBeVisible();
  await expect(brief.getByRole('region', { name: 'STOCK profit evidence' })).toBeVisible();
  await expect(queue.getByRole('heading', { name: 'UNKNOWN evidence' })).toBeVisible();
  await expect(panel.getByRole('row').last().getByRole('cell')).toHaveText(['8', '5']);
  await expect(page.getByText('12 matched weekly rows')).toBeVisible();
});

test('the same filename can retry immediately and remapping clears a stale error', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  const csv = await readFile(sample, 'utf8');
  await submitWeekly(page, csv.replace(',165,', ',bad,'));
  const retry = page.getByRole('button', { name: 'Return to weekly file chooser' });
  await retry.press('Enter');
  await expect(page.getByLabel('Choose a synthetic or sanitized weekly CSV')).toBeFocused();
  await upload(page, csv.replace('sku,', 'product_code,'), 'same.csv');
  const apply = page.getByRole('button', { name: 'Apply weekly import' });
  await expect(apply).toBeDisabled();
  await expect(page.getByRole('status')).toContainText('Choose a column for sku');
  await page.getByRole('button', { name: 'Review sku mapping' }).press('Enter');
  await expect(page.getByRole('combobox', { name: 'sku', exact: true })).toBeFocused();
  await page.getByRole('combobox', { name: 'sku', exact: true }).selectOption('product_code');
  await expect(page.getByText(/Not imported/)).toHaveCount(0);
  await apply.press('Enter');
  await expect(page.getByRole('status')).toContainText('Imported');
  await expect(retry).toHaveCount(0);
  await expect(page.getByText('12 matched weekly rows')).toBeVisible();
});

test('import receipt separates zero from missing costs and only counts accepted rows', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  const [header, stock, returns] = (await readFile(sample, 'utf8')).split('\n');
  const partial = [header, stock.replace(',166,', ',0,'), returns.replace(',165,', ',,')].join(
    '\n',
  );
  await submitWeekly(page, partial);
  const status = page.getByRole('status');
  await expect(status).toContainText(
    'Imported 2 rows for 2026-06-21. Missing net COGS for RETURNS. Measured zero costs: 1.',
  );
  const brief = page.getByRole('region', { name: 'Weekly Business Brief' });
  await expect(brief).toContainText('Partial comparison');
  await expect(brief).not.toContainText('Business follow-up');
  await submitWeekly(page, [header, stock, returns].join('\n'));
  await page.getByRole('button', { name: /Confirm replacement/ }).press('Enter');
  await expect(status).toContainText('Replaced 2 rows for 2026-06-21. No missing net COGS.');
  await expect(page.getByText('10 matched weekly rows')).toBeVisible();
});

test('keyboard review keeps feedback through picker cancellation and starts with cancel', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  const csv = await readFile(sample, 'utf8');
  const status = page.getByRole('status');
  const input = page.getByLabel('Choose a synthetic or sanitized weekly CSV');
  await upload(page, csv.replace(',165,', ','), 'same.csv');
  await expect(status).toBeFocused();
  await input.dispatchEvent('cancel');
  await expect(status).toContainText('Expected 10');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Return to weekly file chooser' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(input).toBeFocused();
  await submitWeekly(page, csv);
  await expect(status).toBeFocused();
  await expect(status).toContainText('Imported 4 rows for 2026-06-21');
  await submitWeekly(page, csv.replace(',165,', ',167,'));
  await expect(page.getByRole('heading', { name: 'Replace 4 rows for 2026-06-21?' })).toBeFocused();
  await input.dispatchEvent('cancel');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Cancel correction' })).toBeFocused();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    ),
  ).toBe(true);
  await page.keyboard.press('Enter');
  await expect(status).toBeFocused();
  await expect(status).toContainText('Correction cancelled');
});

test('a corrected multiline CSV refreshes source line numbers across the brief', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  const csv = await readFile(sample, 'utf8');
  await submitWeekly(page, csv);
  const [header, stock, returns, unknown, control] = csv.trim().split('\n');
  const changed =
    '\uFEFF' +
    [
      header + ',extra',
      stock + ',"a ""quoted""\r\nvalue"',
      '',
      returns.replace(',165,', ',,') + ',',
      unknown + ',',
      control + ',',
    ].join('\r\n');
  await submitWeekly(page, changed);
  const review = page.getByRole('region', { name: 'Review weekly correction' });
  await expect(review).toContainText('saved line 3 (165) → incoming line 5 (Unavailable)');
  await review.getByRole('button', { name: /Confirm replacement/ }).press('Enter');
  const brief = page.getByRole('region', { name: 'Weekly Business Brief' });
  await expect(brief).toContainText('RETURNS · Latest 2026-06-21 · row 5');
  await expect(brief).not.toContainText('RETURNS · Latest 2026-06-21 · row 3');
});

const historyFiles = [
  sample,
  'sample-data/weekly-history/week-2026-06-28.csv',
  'sample-data/weekly-history/week-2026-07-05.csv',
];
async function importHistory(page: Page) {
  await page.goto('/#/exceptions');
  for (const file of historyFiles) await submitWeekly(page, await readFile(file, 'utf8'));
  return page.getByRole('region', { name: 'Weekly Business Brief' });
}

test('repeat decline shows the same SKU over three weeks and leaves stock first', async ({
  page,
}) => {
  const brief = await importHistory(page);
  await expect(brief.getByText(/Repeat decline/)).toBeVisible();
  await expect(brief.getByRole('article').filter({ hasText: 'Check net COGS' })).toContainText(
    /Contribution to profit\s*−\$50\.00/,
  );
  await expect(brief).toContainText('$446.00 → $416.00');
  await expect(brief.getByRole('img')).toHaveAccessibleName(
    'STOCK gross profit by week in USD: 2026-06-21 $114.00, 2026-06-28 $90.00, 2026-07-05 $40.00',
  );
  await brief.getByRole('button', { name: 'Open STOCK gross profit evidence' }).press('Enter');
  const stock = brief.getByRole('region', { name: 'STOCK profit evidence' });
  await expect(stock).toBeFocused();
  const history = stock.getByRole('list', { name: 'STOCK gross profit history' });
  await expect(history.getByRole('listitem')).toHaveText([
    /2026-06-21.*CSV row 2.*\$114\.00.*Starting week/,
    /2026-06-28.*CSV row 2.*\$90\.00.*−\$24\.00/,
    /2026-07-05.*CSV row 2.*\$40\.00.*−\$50\.00/,
  ]);
  await expect(stock).not.toContainText('Recovering');
  await brief.getByText('Compare SKUs and check the calculation').press('Enter');
  const returns = brief.getByRole('rowgroup', { name: 'RETURNS weekly comparison' });
  await expect(returns).toContainText('Recovering');
  await expect(returns.getByRole('listitem').last()).toContainText('+$20.00');
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    ),
  ).toBe(true);
  const queue = page.getByRole('region', { name: 'Prioritized exceptions' });
  const first = queue.getByRole('button').first();
  await expect(first).toContainText('STOCK · Stock cover');
  await first.press('Space');
  await expect(queue).toContainText('3 estimated days of cover');
  await expect(queue).toContainText('Gross margin decline · yellow');
});

test('limited history leaves the latest valid product check intact', async ({ page }) => {
  await page.goto('/#/exceptions');
  const brief = page.getByRole('region', { name: 'Weekly Business Brief' });
  await expect(brief).toContainText('Limited history · No weekly rows for 2026-05-31');
  for (const file of historyFiles.slice(1)) await submitWeekly(page, await readFile(file, 'utf8'));
  await expect(brief).toContainText('No weekly rows for 2026-06-21');
  const [header, stock, returns] = (await readFile(sample, 'utf8')).split('\n');
  await submitWeekly(page, [header, returns].join('\n'));
  await expect(brief).toContainText('No STOCK row for 2026-06-21');
  await submitWeekly(page, [header, stock.replace(',166,', ',,')].join('\n'));
  await expect(brief).toContainText('Missing net COGS for STOCK on 2026-06-21 (row 2)');
  await expect(brief.getByRole('img')).toHaveCount(0);
  await expect(brief.getByRole('article').filter({ hasText: 'Check net COGS' })).toContainText(
    /Contribution to profit\s*−\$50\.00/,
  );
  await brief.getByRole('button', { name: 'Open STOCK gross profit evidence' }).press('Enter');
  const target = brief.getByRole('region', { name: 'STOCK profit evidence' });
  await expect(target).toBeFocused();
  await expect(target.getByRole('list')).toHaveCount(0);
  await expect(target).not.toContainText('Repeat decline');
});

test('historical correction reclassifies the open comparison without changing current profit', async ({
  page,
}) => {
  const brief = await importHistory(page);
  const evidence = brief.getByRole('region', { name: 'STOCK profit evidence' });
  await brief.getByRole('button', { name: 'Open STOCK gross profit evidence' }).press('Enter');
  const csv = await readFile(sample, 'utf8');
  const revised = csv.replace('STOCK,', '\nSTOCK,').replace(',166,', ',200,');
  await submitWeekly(page, revised);
  await page.getByRole('button', { name: 'Cancel correction' }).press('Enter');
  await expect(brief.getByText(/Repeat decline/)).toBeVisible();
  await expect(evidence).toContainText('$114.00');
  await submitWeekly(page, csv.replace(',166,', ',bad,'));
  await expect(page.getByRole('status')).toContainText('Not imported');
  await expect(evidence).toContainText('−$24.00');
  await submitWeekly(page, revised);
  await page.getByRole('button', { name: 'Confirm replacement for 2026-06-21' }).press('Enter');
  await expect(brief.getByText(/New decline/)).toBeVisible();
  await expect(brief).not.toContainText('Repeat decline');
  await expect(brief.getByRole('article').filter({ hasText: 'Check net COGS' })).toContainText(
    /Contribution to profit\s*−\$50\.00/,
  );
  await expect(evidence).toBeVisible();
  await expect(evidence.getByRole('listitem').first()).toContainText(
    /2026-06-21.*CSV row 3.*\$80.00/,
  );
  await expect(evidence.getByRole('listitem').nth(1)).toContainText('+$10.00');
  await expect(evidence).not.toContainText('$114.00');
});

test('copy and fallback follow verified history and never carry a stale classification', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (text: string) => {
          if (document.body.dataset.copied) throw Error('Unavailable');
          document.body.dataset.copied = text;
        },
      },
    });
  });
  const brief = await importHistory(page);
  const copy = brief.getByRole('button', { name: 'Copy weekly summary' });
  await copy.press('Enter');
  await expect(page.locator('body')).toHaveAttribute(
    'data-copied',
    /Repeat decline.*2026-06-28 −\$24.00 and 2026-07-05 −\$50.00/,
  );
  const csv = await readFile(sample, 'utf8');
  for (const cost of ['200', '']) {
    await submitWeekly(page, csv.replace(',166,', ',' + cost + ','));
    await page.getByRole('button', { name: 'Confirm replacement for 2026-06-21' }).press('Enter');
    const manual = brief.getByRole('textbox', { name: 'Weekly summary' });
    await expect(manual).toHaveCount(0);
    await copy.press('Enter');
    await expect(manual).toHaveValue(/Check net COGS/);
    if (cost) await expect(manual).toHaveValue(/New decline.*\+\$10.00/);
    else await expect(manual).not.toHaveValue(/New decline|Repeat decline|Recovering/);
  }
});

test('correcting the middle week moves the action and keyboard target to the newly eligible SKU', async ({
  page,
}) => {
  const brief = await importHistory(page);
  await brief.getByRole('button', { name: 'Open STOCK gross profit evidence' }).press('Enter');
  const revised = (await readFile(historyFiles[1], 'utf8'))
    .replace(',190,', ',250,')
    .replace(',180,', ',100,');
  await submitWeekly(page, revised);
  await page.getByRole('button', { name: 'Confirm replacement for 2026-06-28' }).press('Enter');
  await expect(brief.getByRole('button', { name: 'Open STOCK gross profit evidence' })).toHaveCount(
    0,
  );
  await brief.getByRole('button', { name: 'Open RETURNS gross profit evidence' }).press('Enter');
  const target = brief.getByRole('region', { name: 'RETURNS profit evidence' });
  await expect(target).toBeFocused();
  await expect(brief.getByText(/New decline/)).toBeVisible();
  await expect(target.getByRole('listitem').nth(1)).toContainText(/\$180.00.*\+\$65.00/);
  await expect(target.getByRole('listitem').last()).toContainText(/\$120.00.*−\$60.00/);
  await expect(target).not.toContainText('Recovering');
  const queue = page.getByRole('region', { name: 'Prioritized exceptions' });
  await expect(queue.getByRole('button').first()).toContainText('STOCK · Stock cover');
});

test('three-week evidence distinguishes measured zero cost, flat profit and negative profit', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  for (const [day, cost] of [
    ['06-21', 0],
    ['06-28', 0],
    ['07-05', 500.01],
  ] as const) {
    await applyWeek(page, day, [['STOCK', 500, cost], ...usual.slice(1)]);
  }
  const brief = page.getByRole('region', { name: 'Weekly Business Brief' });
  await expect(brief.getByText(/New decline/)).toBeVisible();
  await brief.getByRole('button', { name: 'Open STOCK gross profit evidence' }).press('Enter');
  const history = brief.getByRole('list', { name: 'STOCK gross profit history' });
  await expect(history.getByRole('listitem').nth(1)).toContainText(
    /\$500\.00.*Change from prior week \$0\.00/,
  );
  await expect(history.getByRole('listitem').last()).toContainText(/−\$0\.01.*−\$500\.01/);
  expect(await history.evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(true);
});

test('first screen pairs exact totals with separate keyboard paths for stock and profit', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  const brief = page.getByRole('region', { name: 'Weekly Business Brief' });
  await expect(brief.getByRole('term')).toHaveText(['Net sales', 'Gross profit']);
  await expect(brief.getByRole('definition')).toHaveText([
    /Latest week \$1,080\.00.*Change from prior week −\$40\.00/,
    /Latest week \$540\.00.*Change from prior week −\$20\.00/,
  ]);
  await expect(brief.getByRole('img')).toHaveCount(0);
  const stock = brief.getByRole('button', { name: 'Stock evidence for STOCK' });
  const profit = brief.getByRole('button', { name: 'Open RETURNS gross profit evidence' });
  await expect(stock).toBeInViewport({ ratio: 1 });
  await expect(profit).toBeInViewport({ ratio: 1 });
  await stock.press('Enter');
  const first = page
    .getByRole('region', { name: 'Prioritized exceptions' })
    .getByRole('button')
    .first();
  await expect(first).toBeFocused();
  await expect(first).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('region', { name: 'STOCK evidence' })).toContainText(
    '3 estimated days of cover',
  );
  await profit.press('Space');
  await expect(brief.getByRole('region', { name: 'RETURNS profit evidence' })).toBeFocused();
  await expect(first).toHaveAttribute('aria-expanded', 'true');
  await page.getByRole('button', { name: 'Import CSV' }).press('Enter');
  await expect(page.getByLabel('Choose a synthetic or sanitized weekly CSV')).toBeFocused();
});
test('zero and negative weekly product profits share one baseline and keep their signs', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  for (const [day, cost] of [
    ['06-21', 400],
    ['06-28', 500],
    ['07-05', 550],
  ] as const) {
    await applyWeek(page, day, [['STOCK', 500, cost], ...usual.slice(1)]);
  }
  const bars = page.getByRole('img', { name: /STOCK gross profit by week/ });
  await expect(bars).toHaveAccessibleName(
    'STOCK gross profit by week in USD: 2026-06-21 $100.00, 2026-06-28 $0.00, 2026-07-05 −$50.00',
  );
  const [positive, zero, negative] = await bars.locator('[style*="width"]').evaluateAll((nodes) =>
    nodes.map((n) => {
      const { left, right, width } = n.getBoundingClientRect();
      return { left, right, width };
    }),
  );
  expect(positive.width).toBeGreaterThan(0);
  expect(zero.width).toBe(0);
  expect(negative.right).toBeCloseTo(zero.left, 1);
  expect(positive.left).toBeCloseTo(zero.left, 1);
  expect(negative.width).toBeCloseTo(positive.width / 2, 1);
});
test('long selected headers remain readable at double text size without horizontal scrolling', async ({
  page,
}) => {
  const brief = await importHistory(page);
  await page.addStyleTag({ content: 'html { font-size:200% }' });
  await brief.getByRole('button', { name: 'Open STOCK gross profit evidence' }).press('Enter');
  const header = 'product_variant_'.repeat(4);
  await upload(page, (await readFile(sample, 'utf8')).replace('sku,', header + ','));
  await page.getByRole('combobox', { name: 'sku', exact: true }).selectOption(header);
  await expect(page.locator('label span').filter({ hasText: header })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
});

test('refund contribution and product movement explain different numbers without opening the ranking', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  const brief = page.getByRole('region', { name: 'Weekly Business Brief' });
  const product = brief.getByRole('article').filter({ hasText: 'Product follow-up' });
  await expect(product).toContainText(/Check refunds\s*Contribution to profit\s*−\$40\.00/);
  await expect(product).toContainText(/Gross profit change\s*−\$20\.00/);
  const open = brief.getByRole('button', { name: 'Open RETURNS gross profit evidence' });
  await open.press('Enter');
  const detail = brief.getByRole('region', { name: 'RETURNS profit evidence' });
  await expect(detail).toBeFocused();
  await expect(detail).toContainText(
    'Largest profit drop among products with a returns or margin warning',
  );
  await expect(detail).toContainText(/2026-06-07\s*\$140\.00.*2026-06-14\s*\$120\.00/);
  await expect(detail.getByLabel('Signed product contributions').locator('dl > div')).toHaveText([
    /discounted sales\s*\$0\.00/,
    /refunds\s*−\$40\.00/,
    /net COGS\s*\+\$20\.00/,
  ]);
  await expect(brief.getByRole('table')).toHaveCount(0);
  await detail.getByText('Profit & margin method').press('Enter');
  await expect(detail.getByText(/Tax and shipping are excluded/)).toBeVisible();
  await expect(detail.getByText(/Gross margin = gross profit/)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(open).toBeFocused();
  await open.press('Space');
  await detail.getByRole('button', { name: 'Back to RETURNS follow-up' }).press('Enter');
  await expect(open).toBeFocused();
  await brief.getByText('Compare SKUs and check the calculation').press('Enter');
  await expect(brief.getByRole('rowgroup', { name: /weekly comparison/ })).toHaveCount(4);
  await brief.getByText('Check business totals', { exact: true }).press('Enter');
  await expect(brief.getByText('($0.00) + (−$40.00) + (+$20.00) = −$20.00')).toBeVisible();
});
test('only fully costed, matched weeks have a business bridge, even below alert thresholds', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  const brief = page.getByRole('region', { name: 'Weekly Business Brief' });
  const comparison = brief.getByText('Compare SKUs and check the calculation');
  const totals = brief.getByText('Check business totals', { exact: true });
  const csv = await readFile(sample, 'utf8');
  await submitWeekly(page, csv.replace(',165,', ',,'));
  await comparison.press('Enter');
  await expect(totals).toHaveCount(0);
  await expect(brief.getByRole('definition').last()).toContainText('Unavailable');
  await submitWeekly(page, csv.replace(',165,', ',0,'));
  await page.getByRole('button', { name: 'Confirm replacement for 2026-06-21' }).press('Enter');
  await expect(totals).toBeVisible();
  await expect(brief.getByRole('definition').last()).toContainText('$650.00');
  await submitWeekly(page, csv.replaceAll('06-21', '06-28').split('\n').slice(0, 3).join('\n'));
  await comparison.press('Enter');
  await expect(totals).toHaveCount(0);
  await expect(brief.getByLabel('Comparison limits')).toContainText('Add rows for 2026-06-28');
});

test('sample links supply only bundled files through July 5 and expose skipped dates', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  await expect(page.getByText('Consecutive sample dates · 2/5')).toBeVisible();
  for (const file of historyFiles) {
    const date = file.slice(-14, -4);
    const link = page.getByRole('link', { name: 'Download next synthetic week · ' + date });
    const pending = page.waitForEvent('download');
    await link.press('Enter');
    const download = await pending;
    expect(download.suggestedFilename()).toBe('week-' + date + '.csv');
    const bytes = await readFile(await download.path(), 'utf8');
    expect(bytes).toEqual(await readFile(file, 'utf8'));
    await submitWeekly(page, bytes);
  }
  await expect(page.getByText(/All bundled dates loaded/)).toBeVisible();
  await expect(page.getByText('Consecutive sample dates · 5/5')).toBeVisible();
  await expect(page.getByRole('link', { name: /Download next/ })).toHaveCount(0);
  const lead = page.getByRole('article').filter({ hasText: 'Product follow-up' });
  await expect(lead).toContainText(/Check net COGS\s*Contribution to profit\s*−\$50\.00/);
  await expect(lead).not.toContainText(/Check refunds|Check discounted sales/);
  await page.getByRole('button', { name: 'Reset demo' }).press('Enter');
  await submitWeekly(page, await readFile(historyFiles[1], 'utf8'));
  await expect(
    page.getByRole('link', { name: 'Download missing synthetic week · 2026-06-21' }),
  ).toBeVisible();
  await expect(page.getByLabel('Comparison limits')).toContainText('No rows for the prior week');
  await expect(page.getByText('Consecutive sample dates · 2/5')).toBeVisible();
});
test('a pending correction has week-only impact and no source change until confirmed', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  const csv = await readFile(sample, 'utf8');
  await submitWeekly(page, csv);
  await submitWeekly(page, await readFile(historyFiles[1], 'utf8'));
  await page.getByText(/Loaded weeks/).press('Enter');
  const sources = page.getByRole('list', { name: 'Loaded weekly sources' });
  await expect(sources.getByRole('listitem')).toHaveCount(4);
  await expect(sources).toContainText(/2026-06-14\s*Starting sample · 4 rows/);
  const original = await sources.innerText();
  const latestFigures = await page.getByRole('definition').allTextContents();
  const revised = csv.replace('280,0,165', '280.01,0,0');
  await submitWeekly(page, revised);
  const review = page.getByRole('region', { name: 'Review weekly correction' });
  await expect(review).toContainText('1 of 4 rows changed');
  await expect(review).toContainText('2026-06-21 · Totals for all 4 rows');
  await expect(review).toContainText('$1,120.00 → $1,120.01 (+$0.01)');
  await expect(review).toContainText('$485.00 → $650.01 (+$165.01)');
  await review.getByText('Check changed product totals').press('Enter');
  await expect(review.getByRole('listitem')).toHaveCount(1);
  await expect(review.getByRole('listitem')).toContainText('RETURNS · row 3 → 3');
  await expect(review.getByRole('listitem')).toContainText('Gross profit $115.00 → $280.01');
  await review.getByRole('button', { name: 'Cancel correction' }).press('Enter');
  expect(await sources.innerText()).toBe(original);
  await submitWeekly(page, csv.split('\n').slice(0, 4).join('\n'));
  await expect(page.getByRole('status')).toContainText('include exactly the saved SKUs');
  await expect(review).toHaveCount(0);
  expect(await sources.innerText()).toBe(original);
  await submitWeekly(page, csv.replace(',165,', ',,'));
  await expect(review).toContainText('$485.00 → Unavailable');
  await expect(review).toContainText('Missing net costs prevent a profit comparison.');
  await review.getByRole('button', { name: /Confirm replacement/ }).press('Enter');
  await expect(sources).toContainText(/2026-06-21\s*Session correction · 4 rows/);
  await expect(sources).toContainText(/2026-06-28\s*Session import · 4 rows/);
  const latestAfter = await page.getByRole('definition').allTextContents();
  expect(latestAfter.map((text) => text.split('Change from prior')[0])).toEqual(
    latestFigures.map((text) => text.split('Change from prior')[0]),
  );
  await expect(page.getByLabel('Comparison limits')).toContainText(
    'RETURNS · Earlier 2026-06-21 · row 3',
  );
  await page.reload();
  await expect(page.getByText(/Loaded weeks \(2\)/)).toBeVisible();
});
test('an explicit foreign currency is rejected without changing sources or figures', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  const csv = (await readFile(sample, 'utf8'))
    .trim()
    .split('\n')
    .map((l, i) => l + (i === 0 ? ',currency' : i === 2 ? ',EUR' : ',USD'))
    .join('\n');
  await upload(page, csv);
  await expect(page.getByRole('status')).toContainText('Incompatible currency on line 3');
  await expect(page.getByRole('button', { name: 'Apply weekly import' })).toHaveCount(0);
  await expect(page.getByText(/Loaded weeks \(2\)/)).toBeVisible();
  await expect(page.getByRole('definition').first()).toContainText('$1,080.00');
  await submitWeekly(page, csv.replace('EUR', 'USD'));
  await expect(page.getByText(/Loaded weeks \(3\)/)).toBeVisible();
});
test('manual summary gives the stock check before the product contribution without leaking filenames', async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', { value: undefined }),
  );
  await page.goto('/#/exceptions');
  const copy = page.getByRole('button', { name: 'Copy weekly summary' });
  await copy.press('Enter');
  const summary = page.getByRole('textbox', { name: 'Weekly summary' });
  await expect(summary).toHaveValue(
    [
      'Comparison · 2026-06-07 → 2026-06-14 · 4/4 SKUs matched · UTC · USD · Synthetic demo',
      'Stock risk · STOCK · 3 days est. cover vs 7 days lead time. Est. 4 days short · 16 units at this rate. Check the next delivery date.',
      'Net sales change −$40.00 · Gross profit change −$20.00',
      'Overall gross profit fell. Net sales did not increase.',
      'Product follow-up · RETURNS had the largest gross profit decline (−$20.00). Check refunds · contribution to profit −$40.00. Verify refunds recorded in each week against the refund ledger.',
      'Provisional · Refunds count when recorded.',
    ].join('\n'),
  );
  await upload(
    page,
    (await readFile(sample, 'utf8')).replace(',165,', ',,'),
    'synthetic-private-name.csv',
  );
  await page.getByRole('button', { name: 'Apply weekly import' }).click();
  await copy.press('Enter');
  await expect(summary).toHaveValue(
    /Net sales change \+\$40\.00 · Gross profit change Unavailable\nCheck missing net COGS · RETURNS 2026-06-21 \(CSV row 3\)/,
  );
  await expect(summary).not.toHaveValue(/private-name|Stock risk|follow-up|on_hand/);
});

test('one stable product check explains an exact tie and a one-cent correction resolves it', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  const brief = page.getByRole('region', { name: 'Weekly Business Brief' });
  await expect(brief.getByText('4/4 SKUs matched')).toBeVisible();
  await applyWeek(page, '06-21', usual);
  const rows: GuestRow[] = [
    ['CONTROL', 800.01, 375],
    ['UNKNOWN', 500, 375],
    ['STOCK', 500, 450],
    ['RETURNS', 500, 450],
  ];
  await applyWeek(page, '06-28', rows);
  await expect(brief).toContainText('+$150.01');
  await expect(brief.getByText('Same profit drop as STOCK')).toBeVisible();
  await expect(brief.getByRole('button', { name: /gross profit evidence/ })).toHaveCount(1);
  await brief.getByRole('button', { name: 'Open RETURNS gross profit evidence' }).press('Enter');
  const panel = brief.getByRole('region', { name: 'RETURNS profit evidence' });
  await expect(panel).toBeFocused();
  await expect(panel).toContainText('Verify net COGS against cost records');
  await expect(panel).not.toContainText('offsets');
  await expect(panel).toContainText('2026-06-28');
  await submitRows(page, '06-28', [rows[3], ['STOCK', 500, 450.01], rows[1], rows[0]]);
  await page.getByRole('button', { name: /Confirm replacement/ }).press('Enter');
  await expect(brief).not.toContainText('Same profit drop');
  await expect(
    brief.getByRole('button', { name: 'Open STOCK gross profit evidence' }),
  ).toBeVisible();
  await applyWeek(page, '07-05', usual.slice(0, 2));
  await expect(brief).toContainText('Matched only · 2/4 SKUs');
  await expect(brief.getByRole('button', { name: /gross profit evidence/ })).toHaveCount(0);
});
test('refund offsets reconcile and equal adverse components share one neutral check', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  const brief = page.getByRole('region', { name: 'Weekly Business Brief' });
  await brief.getByRole('button', { name: 'Open RETURNS gross profit evidence' }).press('Enter');
  const panel = brief.getByRole('region', { name: 'RETURNS profit evidence' });
  await expect(panel).toContainText(
    'Verify refunds recorded in each week against the refund ledger',
  );
  const effects = panel.getByLabel('Signed product contributions');
  await expect(effects).toContainText('Declines and offsets');
  await expect(effects).toContainText(/Total change\s*−\$20\.00/);
  await applyWeek(page, '06-21', usual);
  await applyWeek(page, '06-28', [['STOCK', 500, 425, 40, 50], ...usual.slice(1)]);
  await brief.getByRole('button', { name: 'Open STOCK gross profit evidence' }).press('Enter');
  await expect(
    brief.getByText('Compare the tied entries with both weekly source rows.'),
  ).toBeVisible();
  await expect(brief.getByText('Declines and offsets')).toHaveCount(0);
});
test('mapping readiness and row failures return to the right preserved selection', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  const csv = (await readFile(sample, 'utf8'))
    .replace('sku,', 'identifier,')
    .replace('cogs,', 'cost,extra,')
    .replaceAll(/,(16[456]|140),40,/g, ',bad,$1,40,');
  const apply = page.getByRole('button', { name: 'Apply weekly import' });
  const select = (name: string) => page.getByRole('combobox', { name, exact: true });
  await upload(page, csv);
  await expect(apply).toBeDisabled();
  await select('sku').selectOption('identifier');
  await expect(page.getByRole('status')).toContainText('Choose a column for cogs');
  await select('cogs').selectOption('sales');
  await expect(apply).toBeDisabled();
  await expect(page.getByRole('status')).toContainText('cogs shares a column with sales');
  await select('cogs').selectOption('cost');
  await apply.press('Enter');
  await expect(page.getByRole('status')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Review cogs mapping' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(select('cogs')).toBeFocused();
  await expect(select('sku')).toHaveValue('identifier');
  await expect(page.getByText('8 matched weekly rows')).toBeVisible();
  await select('cogs').selectOption('extra');
  await apply.press('Enter');
  await expect(page.getByText('12 matched weekly rows')).toBeVisible();
  await upload(page, csv.replace('STOCK,', 'BAD,'));
  await apply.press('Enter');
  await expect(page.getByRole('button', { name: 'Review sku mapping' })).toBeVisible();
  await expect(page.getByText('12 matched weekly rows')).toBeVisible();
  await upload(page, 'broken,"quote');
  await expect(apply).toHaveCount(0);
  await expect(page.getByRole('button', { name: /Review .* mapping/ })).toHaveCount(0);
});
test('one retry after a failed second seed fetch loads both weeks exactly once', async ({
  page,
}) => {
  const hits = [0, 0];
  let resolveRetry: () => void = () => {};
  const blocked = new Promise<void>((resolve) => {
    resolveRetry = resolve;
  });
  await page.route('**/samples/week-*.csv', async (route) => {
    const index = route.request().url().endsWith('06-07.csv') ? 0 : 1;
    hits[index]++;
    if (index === 1 && hits[index] === 1)
      return route.fulfill({ status: 503, body: 'Unavailable' });
    if (index === 1) await blocked;
    await route.continue();
  });
  await page.goto('/#/exceptions');
  const retry = page.getByRole('button', { name: 'Retry sample weeks' });
  await expect(retry).toBeVisible();
  const brief = page.getByRole('region', { name: 'Weekly Business Brief' });
  await expect(brief).toHaveCount(0);
  await retry.press('Enter');
  try {
    await expect.poll(() => hits[1]).toBe(2);
    await expect(retry).toBeDisabled();
    await expect(page.getByLabel('Choose a synthetic or sanitized weekly CSV')).toBeDisabled();
    await expect(page.getByRole('button', { name: 'Apply weekly import' })).toHaveCount(0);
    await expect(brief).toHaveCount(0);
  } finally {
    resolveRetry();
  }
  await expect(page.getByText('8 matched weekly rows')).toBeVisible();
  await expect(brief).toContainText('$1,080.00');
  await expect(page.getByRole('main')).toBeFocused();
  expect(hits).toEqual([2, 2]);
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0]);
});

test('the largest stock gap leads the queue, brief and fallback copy', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', { value: undefined }),
  );
  await page.goto('/#/exceptions');
  const brief = page.getByRole('region', { name: 'Weekly Business Brief' });
  await expect(brief).toContainText('Est. 4 days short · 16 units at this rate');
  await applyWeek(page, '06-21', usual);
  await applyWeek(page, '06-28', [
    ['CONTROL', 500, 375, 24],
    ['STOCK', 500, 375, 0],
    usual[1],
    usual[2],
  ]);
  const queue = page.getByRole('region', { name: 'Prioritized exceptions' });
  await expect(queue.getByRole('button')).toHaveText([/STOCK/, /CONTROL/]);
  await expect(brief).toContainText('Est. 7 days short · 28 units');
  await brief.getByRole('button', { name: 'Stock evidence for STOCK' }).press('Enter');
  await expect(queue.getByRole('button').first()).toBeFocused();
  await expect(queue).toContainText('28 shipped ÷ 7 × 7 lead days − 0 on hand');
  await brief.getByRole('button', { name: 'Copy weekly summary' }).press('Enter');
  await expect(brief.getByRole('textbox')).toHaveValue(/Stock risk · STOCK · 0 days/);
});

test('three findings share one queue entry and expand to dated evidence', async ({ page }) => {
  await page.goto('/#/exceptions');
  await applyWeek(page, '06-21', usual);
  const week = '2026-06-28';
  const csv = (await readFile(sample, 'utf8')).split('\n')[0];
  await submitWeekly(
    page,
    [
      csv,
      ...usual.map(([sku], i) =>
        [sku, week, 28, i ? 0 : 4, 500, 0, i ? 375 : null, i ? 40 : 12, week, 7].join(','),
      ),
    ].join('\n'),
  );
  const queue = page.getByRole('region', { name: 'Prioritized exceptions' });
  await expect(queue).toContainText('1 product · Stock risk 1 · Warnings 0 · Data gaps 0');
  const item = queue.getByRole('button');
  await expect(item).toHaveCount(1);
  await expect(item).toContainText('Also · 1 warning · 1 gap');
  await item.press('Space');
  for (const text of [
    'Stock cover · red',
    'Returns spike · yellow',
    'Missing net COGS · 2026-06-28 (row 2) · Session import',
  ])
    await expect(queue).toContainText(text);
  await expect(queue).not.toContainText('Supply the missing');
  await applyWeek(page, '07-05', usual);
  await applyWeek(page, '07-12', usual);
  await expect(queue.getByRole('button')).toHaveCount(0);
  await expect(queue).toContainText('No alerts or data gaps');
});

test('a third business check opens without expanding the SKU ranking', async ({ page }) => {
  await page.goto('/#/exceptions');
  await applyWeek(page, '06-21', usual);
  await applyWeek(page, '06-28', [
    ['STOCK', 500, 375, 12],
    ['RETURNS', 500, 450],
    ...usual.slice(2),
  ]);
  const brief = page.getByRole('region', { name: 'Weekly Business Brief' });
  await expect(brief.getByRole('button', { name: 'Stock evidence for STOCK' })).toBeVisible();
  await expect(
    brief.getByRole('button', { name: 'Open RETURNS gross profit evidence' }),
  ).toBeVisible();
  await expect(brief.getByRole('heading', { name: /Business follow-up/ })).toBeVisible();
  await brief.getByText('Check business totals', { exact: true }).press('Enter');
  await expect(
    brief.getByText('Gross profit across all four SKUs · $500.00 → $425.00'),
  ).toBeVisible();
  await expect(brief.getByRole('table')).toHaveCount(0);
  await applyWeek(page, '07-05', [['STOCK', 500, 475, 12]]);
  await expect(brief).not.toContainText('Business follow-up');
});

test('flat after a decline is stabilized in the comparison, without a new action', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  for (const day of ['06-21', '06-28', '07-05'])
    await applyWeek(page, day, [['STOCK', 500, day === '06-21' ? 499 : 501], ...usual.slice(1)]);
  const brief = page.getByRole('region', { name: 'Weekly Business Brief' });
  await brief.getByText('Compare SKUs and check the calculation').press('Enter');
  const item = brief.getByRole('rowgroup', { name: 'STOCK weekly comparison' });
  await expect(item.getByText(/Stabilized/)).toBeVisible();
  await expect(item.getByRole('listitem')).toHaveText([
    /2026-06-21.*\$1\.00/,
    /2026-06-28.*−\$1\.00.*−\$2\.00/,
    /2026-07-05.*−\$1\.00.*\$0\.00/,
  ]);
  await expect(brief).not.toContainText('Recovering');
  await expect(brief).not.toContainText('Product follow-up');
  await expect(brief.getByText(/Stabilized/)).toHaveCount(1);
});

test('review follows the chosen Sunday without borrowing later rows or changing session history', async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', { value: undefined }),
  );
  await page.goto('/#/exceptions');
  await applyWeek(page, '06-28', usual);
  await applyWeek(page, '07-05', usual);
  const picker = page.getByRole('combobox', { name: 'Review week ending' });
  const brief = page.getByRole('region', { name: 'Weekly Business Brief' });
  await expect(picker).toHaveValue('2026-07-05');
  await picker.press('ArrowDown');
  await expect(picker).toBeFocused();
  await expect(picker).toHaveValue('2026-06-28');
  await expect(brief).toContainText('Latest loaded 2026-07-05');
  await expect(brief).toContainText('Import the week ending 2026-06-21');
  await expect(brief).toContainText('Viewed week only · 4/4 SKUs reported');
  const copy = brief.getByRole('button', { name: 'Copy weekly summary' });
  await copy.press('Enter');
  const summary = brief.getByRole('textbox');
  await expect(summary).toHaveValue(/Historical review · Viewed week only.*2026-06-28/);
  await expect(summary).not.toHaveValue(/2026-07-05|change/);
  await picker.press('ArrowDown');
  await expect(brief).toContainText('Viewing 2026-06-14');
  await expect(brief).toContainText('Review delivery records');
  await brief.getByRole('button', { name: 'Stock evidence for STOCK' }).press('Enter');
  const past = page.getByRole('region', { name: 'STOCK evidence' });
  await expect(past).toContainText('delivery records for 2026-06-14');
  await expect(past).not.toContainText('stock is on the way');
  await expect(brief.getByRole('definition').last()).toContainText('Viewed week $540.00');
  await copy.press('Enter');
  await expect(summary).toHaveValue(/2026-06-07 → 2026-06-14.*\nStock risk · STOCK/);
  await expect(page.getByText('16 matched weekly rows')).toBeVisible();
  await picker.press('Home');
  await expect(picker).toHaveValue('2026-07-05');
  await expect(brief).not.toContainText('Latest loaded');
  await picker.press('End');
  await submitWeekly(page, (await readFile(sample, 'utf8')).replace('STOCK,', 'INVALID,'));
  await expect(picker).toHaveValue('2026-06-07');
  await applyWeek(page, '06-21', usual);
  await expect(picker).toHaveValue('2026-07-05');
  await picker.press('End');
  await page.getByRole('button', { name: 'Reset demo' }).press('Enter');
  await expect(picker).toHaveValue('2026-06-14');
  await expect(page.getByText('8 matched weekly rows')).toBeVisible();
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0]);
});

test('source labels survive historical review and a confirmed older correction', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  const csv = await readFile(sample, 'utf8');
  await submitWeekly(page, csv);
  const brief = page.getByRole('region', { name: 'Weekly Business Brief' });
  await brief.getByRole('button', { name: 'Open STOCK gross profit evidence' }).press('Enter');
  const weeks = brief.getByRole('group', { name: 'Compared weeks' });
  await expect(weeks).toContainText(/Starting sample.*Session import/);
  await applyWeek(page, '06-28', usual);
  const picker = page.getByRole('combobox', { name: 'Review week ending' });
  await picker.selectOption('2026-06-21');
  await submitWeekly(page, csv.replace(',165,', ',,'));
  await page.getByRole('button', { name: 'Confirm replacement for 2026-06-21' }).press('Enter');
  await expect(picker).toHaveValue('2026-06-28');
  await expect(brief).toContainText('RETURNS · Earlier 2026-06-21 · row 3 · Session correction');
  await picker.selectOption('2026-06-21');
  await expect(brief).toContainText('RETURNS · Viewed 2026-06-21 · row 3 · Session correction');
  await page.getByRole('button', { name: /RETURNS · Gross margin/ }).press('Enter');
  const panel = page.getByRole('region', { name: 'RETURNS evidence' });
  await expect(panel).toContainText('Matched weekly CSV row 3 · SKU RETURNS · Session correction');
  await expect(panel).toContainText('Matched weekly CSV row 3 · SKU RETURNS · Starting sample');
  await expect(panel).not.toContainText('weekly.csv');
});

test('consecutive dates track gaps independently of partial SKU coverage', async ({ page }) => {
  await page.goto('/#/exceptions');
  await expect(page.getByText('All 4 SKUs · 2/2 loaded sample dates')).toBeVisible();
  await applyWeek(page, '06-28', usual.slice(0, 2));
  const partial = page.getByText('Partial · 2026-06-28 · Missing UNKNOWN, CONTROL');
  await expect(partial).toBeVisible();
  await expect(page.getByText('Consecutive sample dates · 2/5')).toBeVisible();
  await expect(page.getByText('All 4 SKUs · 2/3 loaded sample dates')).toBeVisible();
  await submitRows(page, '06-28', usual);
  await expect(page.getByRole('status')).toContainText('Duplicate STOCK');
  await expect(partial).toBeVisible();
  await expect(page.getByText('10 matched weekly rows')).toBeVisible();
  await applyWeek(page, '06-21', usual);
  await applyWeek(page, '07-05', usual);
  await expect(page.getByText('Consecutive sample dates · 5/5')).toBeVisible();
  await expect(page.getByText('All 4 SKUs · 4/5 loaded sample dates')).toBeVisible();
  await expect(page.getByText(/Add only missing rows/)).toBeVisible();
  await applyWeek(page, '06-28', usual.slice(2));
  await expect(page.getByText('All 4 SKUs · 5/5 loaded sample dates')).toBeVisible();
  await expect(partial).toHaveCount(0);
  await expect(page.getByText('20 matched weekly rows')).toBeVisible();
});

test('appended rows keep their own provenance beside a corrected subset', async ({ page }) => {
  await page.goto('/#/exceptions');
  await applyWeek(page, '06-21', usual.slice(0, 2));
  await submitRows(page, '06-21', [['STOCK', 500, null], usual[1]]);
  await page.getByRole('button', { name: 'Confirm replacement for 2026-06-21' }).press('Enter');
  await applyWeek(page, '06-21', [['UNKNOWN', 500, null], usual[3]]);
  await expect(
    page.getByText(/Latest · 2026-06-21 · Session correction \+ import · 4 rows/),
  ).toBeVisible();
  const limits = page.getByLabel('Comparison limits');
  await expect(limits).toContainText('STOCK · Latest 2026-06-21 · row 2 · Session correction');
  await expect(limits).toContainText('UNKNOWN · Latest 2026-06-21 · row 2 · Session import');
  await page.getByText('Compare SKUs and check the calculation').press('Enter');
  for (const [sku, source] of [
    ['STOCK', 'Session correction'],
    ['UNKNOWN', 'Session import'],
  ]) {
    await expect(page.getByRole('rowgroup', { name: sku + ' weekly comparison' })).toContainText(
      '2026-06-14 · Starting sample → 2026-06-21 · ' + source,
    );
  }
});

test('stale counts, zero velocity and too few shipments explain separate limits', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  const [header, stock, returns, unknown, control] = (await readFile(sample, 'utf8'))
    .trim()
    .split('\n');
  await submitWeekly(
    page,
    [
      header,
      stock.replace('40,2026-06-21', '0,2026-06-20'),
      returns.replace(',28,', ',0,'),
      unknown.replace(',28,', ',19,'),
      control,
    ].join('\n'),
  );
  const queue = page.getByRole('region', { name: 'Prioritized exceptions' });
  await expect(page.getByRole('button', { name: /Stock evidence for/ })).toHaveCount(0);
  for (const [sku, reason] of [
    ['STOCK', 'snapshot dated 2026-06-20'],
    ['RETURNS', 'zero shipped units'],
    ['UNKNOWN', '2026-06-21 · 19 shipped'],
  ]) {
    await queue.getByRole('button', { name: new RegExp('^' + sku + ' ·') }).press('Enter');
    const panel = queue.getByRole('region', { name: sku + ' evidence' });
    await expect(panel).toContainText(reason);
    await expect(panel).not.toContainText('Estimated gap');
  }
});

test('seed queue shows measured cover and return points before expanding either row', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  const queue = page.getByRole('region', { name: 'Prioritized exceptions' });
  const items = queue.getByRole('button');
  await expect(items.first()).toContainText('3 days est. cover / 7 days lead');
  await expect(items.nth(1)).toContainText('0.00% → 14.29% · +14.29 pp');
  await expect(items.last()).not.toContainText(/pp|%/);
  await items.nth(1).press('Enter');
  const rates = queue.getByRole('group', { name: 'Recorded returns / shipped' });
  await expect(rates).toContainText(/2026-06-07.*0 \/ 28.*0.00%.*2026-06-14.*4 \/ 28.*14.29%/);
  await expect(rates).toContainText('exceed 100%');
  await expect(page.getByRole('button', { name: /Check recorded returns/ })).toHaveCount(0);
});

async function loadRisks(page: Page) {
  await page.goto('/#/exceptions');
  await applyWeek(page, '06-21', usual);
  const day = '2026-06-28';
  const header = (await readFile(sample, 'utf8')).split('\n')[0];
  await submitWeekly(
    page,
    [
      header,
      ...usual.map(([sku], i) =>
        [
          sku,
          day,
          28,
          i === 1 ? 4 : 0,
          500,
          0,
          i === 1 ? 350 : 375,
          [0, 40, 40, 24][i],
          day,
          7,
        ].join(','),
      ),
    ].join('\n'),
  );
}
test('profitable week keeps independent returns and both stock shortcuts', async ({ page }) => {
  await loadRisks(page);
  const brief = page.getByRole('region', { name: 'Weekly Business Brief' });
  const queue = page.getByRole('region', { name: 'Prioritized exceptions' });
  await expect(brief).toContainText('+$25.00');
  await expect(brief).not.toContainText('Product follow-up');
  await expect(brief).toContainText('1 more stock risk');
  await expect(brief.getByRole('group', { name: 'Other stock risks' })).toContainText(
    'Est. 1 day short · 4 units',
  );
  const outcomes = [
    ['Stock evidence for STOCK', 'STOCK'],
    ['Stock evidence for CONTROL', 'CONTROL'],
    ['Check recorded returns · RETURNS', 'RETURNS'],
  ];
  for (const [name, sku] of outcomes) {
    await brief.getByRole('button', { name }).press('Enter');
    const row = queue.getByRole('button', { name: new RegExp('^' + sku + ' ·') });
    await expect(row).toBeFocused();
    await expect(row).toHaveAttribute('aria-expanded', 'true');
    await expect(row).toBeInViewport();
    await expect(queue.getByRole('region', { name: sku + ' evidence' })).toBeVisible();
  }
  await expect(queue.getByRole('button').first()).toContainText('STOCK');
  await expect(brief.getByRole('button', { name: /Check recorded returns/ })).toContainText(
    '+14.29 pp',
  );
  await applyWeek(page, '07-05', usual);
  await expect(brief.getByRole('group', { name: 'Other stock risks' })).toHaveCount(0);
});

test('handoff preserves stock order and return checks across clipboard fallback and historical review', async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (value: string) => {
          if (document.body.dataset.handoff) throw Error('unavailable');
          document.body.dataset.handoff = value;
        },
      },
    }),
  );
  await loadRisks(page);
  const copy = page.getByRole('button', { name: 'Copy weekly summary' });
  await copy.press('Enter');
  await expect(page.getByText('Weekly summary copied.')).toBeVisible();
  const text = (await page.locator('body').getAttribute('data-handoff'))!;
  expect(text).toMatch(
    /STOCK.*7 days short · 28 units.*\nStock risk · CONTROL.*1 day short · 4 units/,
  );
  expect(text).toContain('Check recorded returns · RETURNS · +14.29 pp');
  expect(text).not.toMatch(/\.csv|Product follow-up/);
  await copy.press('Enter');
  const manual = page.getByRole('textbox', { name: 'Weekly summary' });
  await expect(manual).toHaveValue(text);
  await applyWeek(page, '07-05', usual);
  await page.getByLabel('Review week ending').selectOption('2026-06-28');
  await copy.press('Enter');
  await expect(manual).toHaveValue(
    'Historical review · ' +
      text.replaceAll('Check the next delivery date.', 'Review delivery records.'),
  );
  await expect(page.getByRole('group', { name: 'Other stock risks' })).toContainText('CONTROL');
});

test('returns compare both shipment counts and disappear below the minimum', async ({ page }) => {
  await page.goto('/#/exceptions');
  const csv = await readFile(sample, 'utf8');
  await submitWeekly(
    page,
    csv.replace('RETURNS,2026-06-21,28,0', 'RETURNS,2026-06-21,20,25').replace(',165,', ',,'),
  );
  const queue = page.getByRole('region', { name: 'Prioritized exceptions' });
  const trigger = queue.getByRole('button', { name: /RETURNS · Returns spike/ });
  await expect(trigger).toContainText('14.29% → 125.00% · +110.71 pp');
  await expect(trigger).toContainText('Also · 1 gap');
  await trigger.press('Enter');
  const panel = queue.getByRole('group', { name: 'Recorded returns / shipped' });
  await expect(panel).toContainText(/4 \/ 28.*25 \/ 20/);
  await submitWeekly(page, csv.replace('RETURNS,2026-06-21,28,0', 'RETURNS,2026-06-21,19,25'));
  await page.getByRole('button', { name: /Confirm replacement/ }).press('Enter');
  await expect(queue).toContainText('2026-06-21 · 19 shipped');
  await expect(panel).toHaveCount(0);
  await expect(page.getByRole('button', { name: /Check recorded returns/ })).toHaveCount(0);
});

test('margin evidence crosses zero and does not invent a ratio on zero net sales', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  await applyWeek(page, '06-21', usual);
  await applyWeek(page, '06-28', [['STOCK', 500, 550], ...usual.slice(1)]);
  const queue = page.getByRole('region', { name: 'Prioritized exceptions' });
  const control = queue.getByRole('button', { name: /STOCK · Gross margin/ });
  await expect(control).toContainText('25.00% → −10.00% · −35.00 pp');
  await control.press('Enter');
  const pair = queue.getByRole('group', { name: 'Gross profit / net sales' });
  await expect(pair).toContainText('$125.00 / $500.00');
  await expect(pair).toContainText('−$50.00 / $500.00');
  await submitRows(page, '06-28', [['STOCK', 500, 0, 40, 500], ...usual.slice(1)]);
  await page.getByRole('button', { name: /Confirm replacement/ }).press('Enter');
  await expect(pair).toHaveCount(0);
  await expect(queue).toContainText('Gross margin decline · Unavailable');
  await expect(queue).toContainText('Nonpositive net sales · 2026-06-28');
});

test('unpaired cost gap leaves the matched change intact and points to the physical line', async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', { value: undefined }),
  );
  await page.goto('/#/exceptions');
  await applyWeek(page, '06-21', [usual[0]]);
  const header = (await readFile(sample, 'utf8')).split('\n')[0];
  const csv = [
    header,
    'STOCK,2026-06-28,28,0,500,0,350,40,2026-06-28,7',
    '',
    'RETURNS,2026-06-28,28,0,500,0,,40,2026-06-28,7',
  ].join('\n');
  await submitWeekly(page, csv);
  const brief = page.getByRole('region', { name: 'Weekly Business Brief' });
  const reported = brief.getByLabel('Reported week');
  await expect(brief.getByLabel('Matched SKUs only')).toContainText('$150.00');
  await expect(reported).toContainText('2/4 SKUs · Net sales $1,000.00 · Gross profit Unavailable');
  await expect(reported).toContainText('RETURNS · 2026-06-28 · CSV row 4 · Session import');
  await expect(brief.getByLabel('Comparison limits')).not.toContainText('net COGS');
  await brief.getByRole('button', { name: 'Copy weekly summary' }).press('Enter');
  await expect(brief.getByRole('textbox')).toHaveValue(
    /Gross profit change \+\$25.00\nReported.*Unavailable\nUnmatched.*CSV row 4/,
  );
  await submitWeekly(page, csv.replace('0,,40', '0,0,40'));
  await page.getByRole('button', { name: /Confirm replacement/ }).press('Enter');
  await expect(reported).toContainText('Gross profit $650.00');
  await expect(reported).not.toContainText('Unmatched');
  await expect(brief.getByLabel('Matched SKUs only')).toContainText('+$25.00');
  await expect(brief).not.toContainText('Business follow-up');
});

test('partial June 28 download contains only absent fixture rows with no automatic writes', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  await applyWeek(page, '06-28', [['STOCK', 999.99, 120], usual[1]]);
  const link = page.getByRole('link', { name: 'Download 2 missing sample rows · 2026-06-28' });
  const pending = page.waitForEvent('download');
  await link.press('Enter');
  const download = await pending;
  expect(download.suggestedFilename()).toBe('missing-2026-06-28.csv');
  const csv = await readFile(await download.path(), 'utf8');
  const [header, , , unknown, control] = (await readFile(historyFiles[1], 'utf8'))
    .trim()
    .split('\n');
  expect(csv.trim().split(/\r?\n/)).toEqual([header, unknown, control]);
  await expect(page.getByText('10 matched weekly rows')).toBeVisible();
  await submitWeekly(page, csv);
  await expect(link).toHaveCount(0);
  await expect(page.getByText('12 matched weekly rows')).toBeVisible();
  await expect(page.getByRole('definition').first()).toContainText('$2,059.99');
  await submitWeekly(page, csv);
  await expect(page.getByRole('status')).toContainText('Duplicate UNKNOWN');
  await expect(page.getByText('12 matched weekly rows')).toBeVisible();
});

test('pending file read locks reset and reselection and clears the previous Apply', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const original = File.prototype.arrayBuffer;
    File.prototype.arrayBuffer = async function () {
      if (this.name === 'delayed.csv')
        await new Promise<void>((resolve) =>
          document.addEventListener('release-read', () => resolve(), { once: true }),
        );
      return original.call(this);
    };
  });
  await page.goto('/#/exceptions');
  await upload(page, await readFile(sample, 'utf8'));
  const apply = page.getByRole('button', { name: 'Apply weekly import' });
  await expect(apply).toBeVisible();
  await upload(page, await readFile(historyFiles[1], 'utf8'), 'delayed.csv');
  await expect(page.getByLabel('Choose a synthetic or sanitized weekly CSV')).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Reset demo' })).toBeDisabled();
  await expect(apply).toHaveCount(0);
  await page.evaluate(() => document.dispatchEvent(new Event('release-read')));
  await expect(page.getByText(/Ready to add · 2026-06-28 · 4 rows/)).toBeVisible();
  await expect(page.getByText('8 matched weekly rows')).toBeVisible();
  await page.getByRole('button', { name: 'Reset demo' }).press('Enter');
  await expect(apply).toHaveCount(0);
});

test('weekly inspection follows mapping and only commits on explicit approval', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  const csv = (await readFile(sample, 'utf8')).replace('sku,', 'item,');
  const apply = page.getByRole('button', { name: 'Apply weekly import' });
  const preview = page.locator('#weekly-inspection');
  await upload(page, csv);
  await expect(apply).toBeDisabled();
  await expect(preview).toHaveCount(0);
  await page.getByRole('combobox', { name: 'sku', exact: true }).selectOption('item');
  await expect(preview).toContainText(
    'Ready to add · 2026-06-21 · 4 rows · STOCK, RETURNS, UNKNOWN, CONTROL',
  );
  await upload(page, csv.replace(',166,', ',bad,'));
  await expect(preview).toContainText(/Cannot import.*cogs on row 2/);
  await expect(page.getByText('8 matched weekly rows')).toBeVisible();
  await upload(page, csv);
  await apply.press('Enter');
  await upload(page, csv);
  await expect(preview).toContainText('Already loaded · No changes');
  await upload(page, csv.replace(',166,', ',0,'));
  await expect(preview).toContainText('Correction · Confirmation required');
  await expect(page.getByRole('heading', { name: /Replace 4 rows/ })).toHaveCount(0);
  await apply.press('Enter');
  await page.getByRole('button', { name: 'Cancel correction' }).press('Enter');
  await upload(page, csv);
  await expect(preview).toContainText('Already loaded · No changes');
  await expect(page.getByText('12 matched weekly rows')).toBeVisible();
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0]);
});

test('invalid bytes in an extra column cannot hide behind a valid mapping', async ({ page }) => {
  await page.goto('/#/exceptions');
  const csv = (await readFile(sample, 'utf8'))
    .trim()
    .split('\n')
    .map((row, i) => row + (i ? ',ok' : ',notes'))
    .join('\n');
  const input = page.getByLabel('Choose a synthetic or sanitized weekly CSV');
  await expect(input).toBeEnabled();
  await input.setInputFiles({
    name: 'weekly.csv',
    mimeType: 'text/csv',
    buffer: Buffer.concat([Buffer.from(csv), Buffer.from([255])]),
  });
  await expect(page.getByRole('status')).toContainText('UTF-8');
  await expect(page.getByText('8 matched weekly rows')).toBeVisible();
  await upload(page, csv);
  await expect(page.locator('#weekly-inspection')).toContainText('Ready to add');
});

test('a missing weekly cost leaves actual product net sales and the earlier profit visible', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  await applyWeek(page, '06-21', [['STOCK', 300, null, 40, 10], ...usual.slice(1)]);
  await page.getByText('Compare SKUs and check the calculation').press('Enter');
  await expect(page.getByRole('rowgroup', { name: 'STOCK weekly comparison' })).toContainText(
    'Net sales $280.00 → $290.00 · Gross profit $140.00 → Unavailable',
  );
});

test('margin shortcut returns keyboard focus after inspecting a rising-profit SKU', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  await applyWeek(page, '06-21', [['STOCK', 500, 300], ...usual.slice(1)]);
  const link = page.getByRole('button', { name: /Check gross margin · STOCK · −10.00 pp/ });
  await link.press('Enter');
  const row = page.getByRole('button', { name: /^STOCK · Gross margin/ });
  await expect(row).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(link).toBeFocused();
  await link.press('Enter');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(link).toBeFocused();
  await expect(row).toHaveAttribute('aria-expanded', 'false');
});

test('growth can hide a steady-margin loss until a confirmed correction', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', { value: undefined }),
  );
  await page.goto('/#/exceptions');
  const csv = await readFile('sample-data/weekly-review/growth.csv', 'utf8');
  await submitWeekly(page, csv);
  const loss = page
    .locator('summary')
    .filter({ hasText: 'STOCK gross profit −$10.00 despite higher store gross profit' });
  await expect(loss.locator('strong')).toHaveText('−$20.00');
  await loss.press('Enter');
  await expect(
    page.getByText('Verify discounted sales against the sales records for both weeks.', {
      exact: true,
    }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Copy weekly summary' }).press('Enter');
  await expect(page.getByRole('textbox', { name: 'Weekly summary' })).toHaveValue(
    /STOCK gross profit −\$10.00 despite higher store gross profit.*discounted sales/,
  );
  await submitWeekly(page, csv.replace('260,0,130', '300,0,150'));
  await expect(loss).toBeVisible();
  await page.getByRole('button', { name: /Confirm replacement/ }).press('Enter');
  await expect(loss).toHaveCount(0);
  await expect(
    page
      .locator('summary')
      .filter({ hasText: 'RETURNS gross profit −$5.00 despite higher store gross profit' }),
  ).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Weekly summary' })).toHaveCount(0);
});

test('a dated zero with unknown lead time has a record check but no invented gap', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  const csv = (await readFile(sample, 'utf8')).replace('166,40,2026-06-21,7', '166,0,2026-06-21,');
  await submitWeekly(page, csv);
  const count = page.getByRole('button', { name: /STOCK · 0 on hand on 2026-06-21/ });
  await count.press('Enter');
  const evidence = page.getByRole('region', { name: 'STOCK evidence' });
  await expect(evidence).toContainText('missing supplier lead time');
  await expect(evidence).not.toContainText('Estimated gap');
  await submitWeekly(page, csv.replace('166,0,2026-06-21', '166,0,2026-06-20'));
  await page.getByRole('button', { name: /Confirm replacement/ }).press('Enter');
  await expect(count).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Back to weekly brief' })).toHaveCount(0);
});

for (const [code, language, settings, brief, action, invalid, apply, cost, margins] of [
  [
    'en',
    'Language',
    'Settings',
    'Weekly brief',
    'Check whether stock is on the way',
    'Incompatible currency on line',
    'Apply weekly import',
    'Check net COGS in these CSV rows',
    'Reported SKU margins',
  ],
  [
    'zh-CN',
    '语言',
    '设置',
    '经营周报',
    '核查在途库存',
    '币种不兼容',
    '应用每周导入',
    '核对以下 CSV 行的净销货成本',
    '已上报 SKU 的毛利',
  ],
  [
    'ko',
    '언어',
    '설정',
    '주간 보고서',
    '입고 예정 재고를 확인',
    '지원하지 않는 통화',
    '주간 데이터 반영',
    '다음 CSV 행의 순매출원가 확인',
    '보고된 SKU별 매출총이익',
  ],
  [
    'ja',
    '言語',
    '設定',
    '週報',
    '入荷予定を確認',
    '未対応の通貨',
    '週次データを反映',
    '次のCSV行の純売上原価を確認',
    '報告済みSKU別の粗利益',
  ],
]) {
  test(
    'guest language ' + code + ' persists and preserves evidence and weekly imports',
    async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 800 });
      await page.goto('/#/exceptions');
      await page.locator('header summary').press('Enter');
      const picker = page.locator('header details select');
      await expect(picker.locator('option')).toHaveText([
        'English',
        '简体中文',
        '한국어',
        '日本語',
      ]);
      await page.getByRole('button', { name: /^STOCK · Stock cover/ }).click();
      await picker.selectOption(code === 'en' ? 'ja' : 'en');
      await picker.selectOption(code);
      await expect(picker).toHaveAccessibleName(language);
      await expect(page.locator('header summary')).toHaveText(settings);
      await expect(page.locator('html')).toHaveAttribute('lang', code);
      await expect(page.locator('main')).toContainText(brief);
      await expect(page.locator('main')).toContainText(action);
      for (const value of ['$1,080.00', '−$40.00', '$540.00', '−$20.00'])
        await expect(page.locator('main')).toContainText(value);
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
        .toBeLessThanOrEqual(320);
      await page.reload();
      await expect(page.locator('html')).toHaveAttribute('lang', code);
      await expect(picker).toHaveValue(code);
      const reported = page.locator('details').filter({ hasText: margins });
      await reported.locator('summary').press('Enter');
      await expect(reported.getByRole('listitem')).toHaveCount(4);
      await expect(reported.getByRole('listitem').first()).toContainText('50.00%');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        320,
      );
      const input = page.locator('input[type=file]').first();
      await expect(input).toBeEnabled();
      const selectFile = (text: string) =>
        input.setInputFiles({
          name: 'sample.csv',
          mimeType: 'text/csv',
          buffer: Buffer.from(text),
        });
      await selectFile('sku,currency\nSTOCK,EUR');
      await expect(page.locator('#weekly-feedback')).toContainText(invalid);
      await page.locator('header summary').press('Enter');
      await picker.selectOption('en');
      await expect(page.locator('#weekly-feedback')).toContainText(
        'Incompatible currency on line 2',
      );
      await picker.selectOption(code);
      await page.locator('header summary').press('Enter');
      await selectFile((await readFile(sample, 'utf8')).replace(',165,', ',,'));
      await expect(page.getByRole('combobox', { name: 'sku', exact: true })).toHaveValue('sku');
      await page.getByRole('button', { name: apply, exact: true }).click();
      await expect(page.locator('main')).toContainText(cost);
      await expect(page.locator('main')).toContainText('+$40.00');
      await page.locator('header summary').press('Enter');
      await picker.selectOption('en');
      await expect(page.locator('main')).toContainText('Check net COGS in these CSV rows');
      await expect(page.locator('main')).toContainText('RETURNS · Latest 2026-06-21 · row 3');
    },
  );
}

test('reported margins expose improving losses without a comparison alert', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/#/exceptions');
  const snapshot = page.locator('details').filter({ hasText: 'Reported SKU margins' });
  await snapshot.locator('summary').click();
  await expect(snapshot.getByRole('listitem')).toHaveCount(4);
  const csv = (await readFile(sample, 'utf8'))
    .replace(',140,', ',300,')
    .replace(',164,', ',,')
    .replace(',280,0,165,', ',280,280,165,');
  for (const data of [
    csv,
    csv.replaceAll('2026-06-21', '2026-06-28').replace(',300,', ',280.01,'),
  ]) {
    await upload(page, data);
    await page.getByRole('button', { name: 'Apply weekly import' }).click();
    await expect(snapshot).toContainText('SKUs with gross losses · 2');
  }
  const items = snapshot.getByRole('listitem');
  await expect(items.first()).toContainText(
    'RETURNS · Gross profit −$165.00 · Gross margin Unavailable',
  );
  await expect(items.first()).toContainText('Check refund dates');
  await expect(items.nth(1)).toContainText('CONTROL · Gross profit −$0.01 · Gross margin −<0.01%');
  await expect(items.nth(1)).toContainText('row 5');
  await expect(items.last()).toContainText('UNKNOWN · Gross profit Unavailable');
  await page.getByRole('button', { name: 'Copy weekly summary' }).click();
  const text = await page.evaluate(() => navigator.clipboard.readText());
  expect(text).toContain('CONTROL · Gross profit −$0.01');
  expect(text).toContain('Check discounts');
  await page.getByLabel('Review week ending').selectOption('2026-06-21');
  await expect(items.nth(1)).toContainText('CONTROL · Gross profit −$20.00');
  await expect(items.nth(1)).toContainText('$300.00');
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  ).toBeTruthy();
});

test('review one-sided returns and refunds outside the alert queue across languages, weeks and corrections', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/#/exceptions');
  const review = page.getByRole('region', { name: 'Review returns and refunds' });
  await expect(review).toHaveCount(0);
  const csv = await readFile(sample, 'utf8');
  await submitWeekly(
    page,
    csv
      .replace('28,0,280,0,140', '28,0,280,0.01,140')
      .replace('28,0,280,0,165', '28,1,280,0,165')
      .replace('28,0,280,0,164', '28,1,280,5,164'),
  );
  const queue = page.getByRole('region', { name: 'Prioritized exceptions' });
  await expect(queue.getByRole('button')).toHaveCount(1);
  await expect(queue).toContainText('UNKNOWN');
  await expect(review.getByRole('listitem')).toHaveCount(2);
  await expect(review).toContainText('2026-06-21');
  await expect(review).toContainText('CONTROL · Units returned 0 · Refunds (USD) $0.01');
  await expect(review).toContainText('Session import · CSV row 5');
  await expect(review).toContainText('RETURNS · Units returned 1 · Refunds (USD) $0.00');
  await expect(review).toContainText('Session import · CSV row 3');
  await page.locator('header summary').press('Enter');
  const picker = page.locator('header details select');
  for (const [code, title, price, exchange] of [
    ['zh-CN', '核对退货与退款', '核对调价记录', '核对换货记录'],
    ['ko', '반품 및 환불 확인', '가격 조정 내역', '교환 내역'],
    ['ja', '返品と返金の確認', '価格調整の記録', '交換記録'],
    ['en', 'Review returns and refunds', 'Check price adjustments', 'Check exchange records'],
  ]) {
    await picker.selectOption(code);
    const localized = page.getByRole('region', { name: title });
    for (const value of [price, exchange, 'CONTROL', '$0.01', 'RETURNS', '$0.00'])
      await expect(localized).toContainText(value);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      320,
    );
  }
  await page.locator('header summary').press('Enter');
  await submitWeekly(page, csv.replaceAll('06-21', '06-28'));
  await expect(review).toHaveCount(0);
  await page.getByLabel('Review week ending').selectOption('2026-06-21');
  await expect(review).toContainText('$0.01');
  await submitWeekly(page, csv);
  await expect(review).toContainText('$0.01');
  await page.getByRole('button', { name: 'Confirm replacement for 2026-06-21' }).press('Enter');
  await expect(review).toHaveCount(0);
});

test('one preview identifies two invalid rows and the corrected file imports once', async ({
  page,
}) => {
  await page.goto('/#/exceptions');
  const csv = await readFile(sample, 'utf8');
  await upload(page, csv.replace('28,0', '-1,0').replace(',165,', ',bad,'));
  const preview = page.locator('#weekly-inspection');
  await expect(preview).toContainText('Row errors (2)');
  await expect(preview).toContainText('STOCK · Check shipped on row 2');
  await expect(preview).toContainText('RETURNS · Check cogs on row 3');
  const apply = page.getByRole('button', { name: 'Apply weekly import' });
  await apply.press('Enter');
  const feedback = page.locator('#weekly-feedback');
  await expect(feedback).toBeFocused();
  await expect(feedback).toContainText('cogs on row 3');
  await expect(page.getByText('8 matched weekly rows')).toBeVisible();
  await upload(page, csv);
  await expect(preview).toContainText('Ready to add');
  await apply.click();
  await expect(page.getByText('12 matched weekly rows')).toBeVisible();
});
