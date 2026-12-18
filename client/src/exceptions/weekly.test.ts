import assert from 'node:assert/strict';
import test from 'node:test';
import { fields, readWeek, appendWeek } from './weekly';
import { weeklyPreview } from './weeklyCsv';

const header = fields.join(',');
const stock = 'STOCK,2026-06-21,28,0,280,0,166,40,2026-06-21,7';
const returns = stock.replace('STOCK', 'RETURNS');
const mapping = Object.fromEntries(fields.map((f) => [f, f]));
const preview = (...rows: string[]) => weeklyPreview([header, ...rows].join('\n'));
const saved = readWeek(preview(stock, returns), mapping);

test('a duplicate within the upload takes precedence over a saved key', () => {
  assert.throws(
    () => appendWeek(saved, preview(stock, returns, '', stock), mapping),
    /Duplicate STOCK for 2026-06-21 in this file on lines 2 and 5/,
  );
  assert.throws(
    () => appendWeek(saved, preview('', returns), mapping),
    /RETURNS for 2026-06-21 on incoming line 3.*saved.*line 3/,
  );
  assert.equal(saved.length, 2);
});
