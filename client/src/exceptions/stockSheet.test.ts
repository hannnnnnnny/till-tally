import { stockSheetCsv } from './stockSheetCsv';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { assess } from './rules';
import { fields, readWeek } from './weekly';
import { weeklyPreview } from './weeklyCsv';
import { stockSheet } from './stockSheet';

const read = (path: string) =>
  readWeek(
    weeklyPreview(readFileSync(new URL(path, import.meta.url), 'utf8')),
    Object.fromEntries(fields.map((k) => [k, k])),
  );
const start = read('../../public/samples/week-2026-06-14.csv');
const partial = read('../../../sample-data/weekly-review/stock-sheet.csv');
test('viewed stock sheet includes normal SKUs and signed net shipments without borrowing old rows', () => {
  assert.equal(stockSheet([]), null);
  const full = stockSheet(assess(start))!;
  assert.deepEqual([full.netUnits, full.net, full.lines.length], [108n, 108000n, 4]);
  assert.equal(full.lines.find((l) => l.sku === 'RETURNS')?.netUnits, 24n);
  const sheet = stockSheet(assess([...start, ...partial]))!;
  assert.deepEqual([sheet.netUnits, sheet.net, sheet.missing], [3n, 0n, ['CONTROL']]);
  const returned = sheet.lines.find((l) => l.sku === 'RETURNS')!;
  assert.deepEqual(
    [returned.netUnits, returned.net, returned.refunds, returned.line],
    [-2n, -2001n, 3003n, 3],
  );
});
test('dated zero, mismatched dates and unmeasured cover stay distinct', () => {
  const states = (rows: typeof start) =>
    Object.fromEntries(stockSheet(assess(rows))!.lines.map((l) => [l.sku, l.status]));
  assert.deepEqual(states(start), {
    STOCK: 'below_lead',
    RETURNS: 'counted',
    UNKNOWN: 'unknown_cover',
    CONTROL: 'counted',
  });
  assert.deepEqual(states(partial), {
    STOCK: 'zero',
    RETURNS: 'other_date',
    UNKNOWN: 'missing_count',
  });
  assert.equal(states([{ ...partial[0], snapshot: null }]).STOCK, 'undated');
});
test('spreadsheet rows preserve cents, physical lines, missing coverage and empty quantities', () => {
  const csv = stockSheetCsv(stockSheet(assess(partial))!).split('\r\n');
  assert.equal(csv.length, 5);
  assert.ok(
    csv.includes(
      'RETURNS,2026-06-21,1,3,-2,4,2026-06-19,other_date,10.02,30.03,-20.01,Session import,3,CONTROL',
    ),
  );
  assert.ok(
    csv.includes(
      'UNKNOWN,2026-06-21,0,0,0,,,missing_count,0.00,0.00,0.00,Session import,4,CONTROL',
    ),
  );
});
