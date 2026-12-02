import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { strFromU8, unzipSync } from 'fflate';
import { buildZip, neutralizeFormula, toCsv } from './csvExport';

describe('neutralizeFormula', () => {
  it('prefixes values a spreadsheet would execute as formulas', () => {
    for (const value of ['=SUM(A1)', '+1', '-2+3', '@cmd', '\tx', '\rx']) {
      assert.equal(neutralizeFormula(value), `'${value}`, value);
    }
  });

  it('leaves ordinary values alone', () => {
    assert.equal(neutralizeFormula('Mug'), 'Mug');
    assert.equal(neutralizeFormula('a=b'), 'a=b');
  });
});

describe('toCsv', () => {
  it('writes a header row and quotes values that need it', () => {
    const csv = toCsv(
      ['sku', 'name', 'price', 'sold_at'],
      [
        ['A-1', 'Mug, "large"', 4.5, new Date('2026-06-01T00:00:00.000Z')],
        ['=HYPERLINK("x")', null, 0, null],
      ],
    );

    assert.equal(
      csv,
      'sku,name,price,sold_at\n' +
        'A-1,"Mug, ""large""",4.5,2026-06-01T00:00:00.000Z\n' +
        `"'=HYPERLINK(""x"")",,0,\n`,
    );
  });
});

describe('buildZip', () => {
  it('packages named files that round-trip', () => {
    const zip = buildZip({ 'products.csv': 'sku\nA-1\n', 'README.txt': 'hello' });
    const files = unzipSync(zip);

    assert.deepEqual(Object.keys(files).sort(), ['README.txt', 'products.csv']);
    assert.equal(strFromU8(files['products.csv'] ?? new Uint8Array()), 'sku\nA-1\n');
  });
});
