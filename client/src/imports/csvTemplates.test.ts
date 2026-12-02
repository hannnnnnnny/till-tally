import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { buildTemplateCsv, templateFileName } from './csvTemplates';
import { createCsvPreview, createDefaultColumnMapping } from './preview';
import { validateMappedCsvRows } from './rowValidation';

const TODAY = new Date('2026-12-02T09:00:00Z');

describe('buildTemplateCsv', () => {
  it('produces an orders template whose example rows pass validation', async () => {
    const csv = buildTemplateCsv('ORDERS', TODAY);
    const preview = await createCsvPreview(new File([csv], 'orders.csv'));
    const validation = validateMappedCsvRows(
      preview,
      'ORDERS',
      createDefaultColumnMapping(preview, 'ORDERS'),
    );

    assert.match(csv, /^order_number,order_date,channel,total_amount/);
    assert.match(csv, /2026-12-01/);
    assert.equal(preview.detectedType, 'ORDERS');
    assert.equal(validation.failedRows, 0);
  });

  it('produces a products template whose example rows pass validation', async () => {
    const csv = buildTemplateCsv('PRODUCTS', TODAY);
    const preview = await createCsvPreview(new File([csv], 'products.csv'));
    const validation = validateMappedCsvRows(
      preview,
      'PRODUCTS',
      createDefaultColumnMapping(preview, 'PRODUCTS'),
    );

    assert.equal(preview.detectedType, 'PRODUCTS');
    assert.equal(validation.failedRows, 0);
  });

  it('names files by type', () => {
    assert.equal(templateFileName('ORDERS'), 'tilltally-orders-template.csv');
    assert.equal(templateFileName('PRODUCTS'), 'tilltally-products-template.csv');
  });
});
