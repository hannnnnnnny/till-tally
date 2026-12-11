import { expect, test, type Page } from '@playwright/test';
import { expectAccessible, expectNoHorizontalOverflow, mockSignedInApi } from './support/app';

const PRODUCTS_WITH_BAD_ROW = [
  'Item SKU,Title,COGS,Stock',
  'WJ-001,Women Jacket,38.00,5',
  'HM-002,Mug Set,not-a-price,20',
  'TS-004,T-shirt,12.00,3',
].join('\n');

type ImportState = { uploadedCsv: string | null; failUpload: boolean };

async function mockImportsApi(page: Page, state: ImportState) {
  await mockSignedInApi(page, async (route, path, method) => {
    if (path === '/api/import/jobs' && method === 'GET') {
      await route.fulfill({
        json: { data: [], meta: { page: 1, pageSize: 10, total: 0, totalPages: 0 } },
      });
      return true;
    }

    if (path === '/api/import/products' && method === 'POST') {
      state.uploadedCsv = route.request().postData();

      if (state.failUpload) {
        await route.fulfill({
          status: 500,
          json: { error: { code: 'INTERNAL_ERROR', message: 'Import service unavailable' } },
        });
        return true;
      }

      await route.fulfill({
        status: 201,
        json: {
          jobId: 'job-1',
          importType: 'PRODUCTS',
          status: 'COMPLETED',
          rowsTotal: 2,
          rowsImported: 2,
          rowsFailed: 0,
          errors: [],
          warnings: [],
        },
      });
      return true;
    }

    return false;
  });
}

async function chooseCsv(page: Page, contents: string) {
  await page.locator('#csv-file').setInputFiles({
    name: 'shop-products.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from(contents),
  });
}

test('previews, maps aliases, reviews rows and imports only valid rows at 375px', async ({
  page,
}) => {
  const state: ImportState = { uploadedCsv: null, failUpload: false };
  await mockImportsApi(page, state);
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/imports');

  await expect(page.getByRole('heading', { level: 2, name: 'CSV imports' })).toBeVisible();
  await page.getByRole('button', { name: 'Products', exact: true }).click();
  await chooseCsv(page, PRODUCTS_WITH_BAD_ROW);

  await expect(page.getByRole('heading', { name: 'shop-products.csv' })).toBeVisible();
  await expect(page.getByText('3 rows checked')).toBeVisible();
  await expect(page.getByText('1 failed rows need a decision before import.')).toBeVisible();
  const issueRow = page.getByRole('row').filter({ hasText: 'Value must be a number' });
  await expect(issueRow).toContainText('3');
  await expect(issueRow).toContainText('cost_price');
  await expect(page.getByRole('button', { name: 'Confirm import' })).toBeDisabled();
  await expectNoHorizontalOverflow(page);
  await expectAccessible(page, 'row review');

  await page.getByRole('button', { name: 'Skip invalid rows' }).click();
  await page.getByRole('button', { name: 'Confirm import' }).click();

  await expect(page.getByText('Import result')).toBeVisible();
  expect(state.uploadedCsv).toContain('sku,name,cost_price,current_stock');
  expect(state.uploadedCsv).toContain('WJ-001,Women Jacket,38.00,5');
  expect(state.uploadedCsv).not.toContain('HM-002');
  await expectNoHorizontalOverflow(page);
});

test('corrects a failed row inline and imports the corrected value at 375px', async ({ page }) => {
  const state: ImportState = { uploadedCsv: null, failUpload: false };
  await mockImportsApi(page, state);
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/imports');

  await page.getByRole('button', { name: 'Products', exact: true }).click();
  await chooseCsv(page, PRODUCTS_WITH_BAD_ROW);
  await page.getByRole('button', { name: 'Fix row 3' }).click();

  const form = page.getByRole('form', { name: 'Correct row 3' });
  const costInput = form.getByLabel('Cost price');
  await expect(costInput).toHaveValue('not-a-price');
  await expect(costInput).toHaveAttribute('aria-invalid', 'true');
  await expect(costInput).toHaveAccessibleDescription('Value must be a number');
  await expectAccessible(page, 'row correction form');
  await expectNoHorizontalOverflow(page);

  await costInput.fill('10.00');
  await form.getByRole('button', { name: 'Save correction' }).click();

  await expect(page.getByText('All failed rows have been corrected.')).toBeVisible();
  await expect(page.getByText('All mapped rows passed preflight validation.')).toBeVisible();
  await page.getByRole('button', { name: 'Confirm import' }).click();

  await expect(page.getByText('Import result')).toBeVisible();
  expect(state.uploadedCsv).toContain('HM-002,Mug Set,10.00,20');
  expect(state.uploadedCsv).not.toContain('not-a-price');
});

test('asks for confirmation before undoing corrections', async ({ page }) => {
  await mockImportsApi(page, { uploadedCsv: null, failUpload: false });
  await page.goto('/imports');

  await page.getByRole('button', { name: 'Products', exact: true }).click();
  await chooseCsv(page, PRODUCTS_WITH_BAD_ROW);
  await page.getByRole('button', { name: 'Fix row 3' }).click();
  await page.getByRole('form', { name: 'Correct row 3' }).getByLabel('Cost price').fill('10.00');
  await page.getByRole('button', { name: 'Save correction' }).click();

  await page.getByRole('button', { name: 'Undo corrections (1)' }).click();
  await expect(page.getByText('Undo 1 corrected row?')).toBeVisible();
  await page.getByRole('button', { name: 'Keep' }).click();
  await expect(page.getByText('All failed rows have been corrected.')).toBeVisible();

  await page.getByRole('button', { name: 'Undo corrections (1)' }).click();
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(page.getByText('1 failed rows need a decision before import.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Fix row 3' })).toBeVisible();
});

test('shows an error state when the import request fails', async ({ page }) => {
  const state: ImportState = { uploadedCsv: null, failUpload: true };
  await mockImportsApi(page, state);
  await page.goto('/imports');

  await page.getByRole('button', { name: 'Products', exact: true }).click();
  await chooseCsv(page, 'sku,name,cost_price\nA-100,Mug,4.00\n');
  await page.getByRole('button', { name: 'Confirm import' }).click();

  await expect(page.getByText('Import service unavailable')).toBeVisible();
  await expectAccessible(page, 'upload error');
});

test('explains that a non-CSV header row cannot be previewed', async ({ page }) => {
  await mockImportsApi(page, { uploadedCsv: null, failUpload: false });
  await page.goto('/imports');

  await chooseCsv(page, '   \n');

  await expect(page.getByText('CSV file is empty')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Confirm import' })).toBeDisabled();
});

test('Shopify order suggestions keep POS location and refund amounts out of unrelated fields', async ({
  page,
}) => {
  await mockImportsApi(page, { uploadedCsv: null, failUpload: false });
  await page.goto('/imports');
  await page.locator('#csv-file').setInputFiles('sample-data/shopify/orders.csv');
  await page.getByRole('button', { name: 'Apply suggestions' }).click();
  await expect(page.locator('#mapping-order_number')).toHaveValue('Name');
  await expect(page.locator('#mapping-sku')).toHaveValue('Lineitem SKU');
  for (const field of ['customer_region', 'cost_price', 'total_price']) {
    await expect(page.locator('#mapping-' + field)).toHaveValue('');
  }
  await expect(page.getByRole('button', { name: 'Confirm import' })).toBeDisabled();
});

test('a prepared Shopify order summary passes Orders preview without line-item data', async ({
  page,
}) => {
  await mockImportsApi(page, { uploadedCsv: null, failUpload: false });
  await page.goto('/imports');
  // One summary for the one invented POS order, reported on its UTC calendar date.
  await chooseCsv(
    page,
    'order_number,order_date,channel,total_amount\n#DEMO-101,2026-06-12,IN_STORE,30.00',
  );
  await expect(page.getByText('All mapped rows passed preflight validation.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Confirm import' })).toBeEnabled();
});

test('Shopify inventory quantities never become product cost or sale dates', async ({ page }) => {
  await mockImportsApi(page, { uploadedCsv: null, failUpload: false });
  await page.goto('/imports');
  await page.getByRole('button', { name: 'Products', exact: true }).click();
  for (const format of ['all-states', 'available']) {
    await page
      .locator('#csv-file')
      .setInputFiles('sample-data/shopify/inventory-' + format + '.csv');
    await page.getByRole('button', { name: 'Apply suggestions' }).click();
    await expect(page.locator('#mapping-sku')).toHaveValue('SKU');
    for (const field of ['cost_price', 'current_stock', 'last_sold_at']) {
      await expect(page.locator('#mapping-' + field)).toHaveValue('');
    }
    await expect(page.getByRole('button', { name: 'Confirm import' })).toBeDisabled();
  }
});

test('Orders preview flags exact Trade Me tags only in Shopify order files', async ({ page }) => {
  await mockImportsApi(page, { uploadedCsv: null, failUpload: false });
  await page.goto('/imports');
  const warning = page.getByText('This Shopify file contains orders tagged trademe.', {
    exact: false,
  });
  const headers = 'Name,Lineitem SKU,Lineitem quantity,Tags,Total,Created at,Source';
  // Independent purchases of the same item at the same price. No order references are supplied.
  const rows = [
    'S-71,MUG,1,"gift, trademe",24,2026-06-12,ONLINE',
    'S-72,MUG,1,web,24,2026-06-12,ONLINE',
  ];
  await chooseCsv(page, [headers, ...rows].join('\n'));
  await expect(warning).toBeVisible();
  await expect(warning).toContainText('set aside uncertain matches');
  // Preview just the order summaries after excluding optional line-item fields.
  await page.locator('#mapping-sku').selectOption('');
  await page.locator('#mapping-quantity').selectOption('');
  await expect(page.getByRole('button', { name: 'Confirm import' })).toBeEnabled();
  await expect(warning).toBeVisible();

  for (const csv of [
    [headers, 'S-71,MUG,1,trademe-test,24', 'S-72,MUG,1,,24'].join('\n'),
    'Name,Lineitem SKU,Lineitem quantity,Total\nS-71,MUG,1,24',
    'Name,Lineitem SKU,Lineitem quantity,Tags,Tags\nS-71,MUG,1,trademe,web',
    'order_number,order_date,channel,total_amount,Tags\nS-71,2026-06-12,ONLINE,24,trademe',
  ]) {
    await chooseCsv(page, csv);
    await expect(warning).toHaveCount(0);
  }
});
