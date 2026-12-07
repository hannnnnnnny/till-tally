import assert from 'node:assert/strict';
import test from 'node:test';
import { checkPreview, checkUpload } from './importLimits';
import type { CsvPreview } from '../imports/preview';
test('bounds uploads and allows another attempt after the window expires', () => {
  const file = new File(['synthetic'], 'sample.csv', { type: 'text/csv' });
  assert.throws(() => checkUpload(new File(['x'], 'sample.csv', { type: 'text/html' }), []), /CSV/);
  assert.throws(() => checkUpload(new File([new Uint8Array(262145)], 'sample.csv'), []), /256/);
  const attempts = Array.from({ length: 20 }, () => 1000);
  assert.throws(() => checkUpload(file, attempts, 60999), /minute/);
  assert.deepEqual(checkUpload(file, attempts, 61000), [61000]);
});
test('limits row count and header expansion before rendering the mapping', () => {
  const preview = { rowsTotal: 1, headers: ['sku'] } as CsvPreview;
  assert.throws(() => checkPreview({ ...preview, rowsTotal: 1001 }), /1,000/);
  assert.throws(() => checkPreview({ ...preview, headers: Array(25).fill('synthetic') }), /24/);
  assert.throws(() => checkPreview({ ...preview, headers: ['x'.repeat(65)] }), /64/);
});
