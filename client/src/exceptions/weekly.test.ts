import assert from 'node:assert/strict';
import test from 'node:test';
import { fields, readWeek, planWeek } from './weekly';
import { weeklyPreview } from './weeklyCsv';

const header = fields.join(',');
const stock = 'STOCK,2026-06-21,28,0,280,0,166,40,2026-06-21,7';
const returns = stock.replace('STOCK', 'RETURNS');
const mapping = Object.fromEntries(fields.map((f) => [f, f]));
const preview = (...rows: string[]) => weeklyPreview([header, ...rows].join('\n'));
const saved = readWeek(preview(stock, returns), mapping);

test('a duplicate within the upload takes precedence over a saved key', () => {
  assert.throws(
    () => planWeek(saved, preview(stock, returns, '', stock), mapping),
    /Duplicate STOCK for 2026-06-21 in this file on lines 2 and 5/,
  );
  assert.throws(
    () => planWeek(saved, preview('', returns), mapping),
    /RETURNS for 2026-06-21 on incoming line 3.*saved.*line 3/,
  );
  assert.equal(saved.length, 2);
});

test('the same week can use different order, spacing, decimal formatting and source lines', () => {
  const plan = planWeek(saved, preview('', returns, ' ' + stock.replace('166', '166.00')), mapping);
  assert.equal(plan.kind, 'unchanged');
  assert.deepEqual(
    saved.map((r) => r.row),
    [2, 3],
  );
});

test('overlaps do not append part of a file or conflate missing costs with zero', () => {
  const missing = returns.replace(',166,', ',,');
  const zero = returns.replace(',166,', ',0,');
  const before = readWeek(preview(missing), mapping);
  assert.throws(() => planWeek(before, preview(zero), mapping), /Duplicate/);
  assert.equal(before[0].cogs, null);
  const extra = returns.replace('RETURNS', 'CONTROL');
  assert.throws(() => planWeek(saved, preview(extra, stock), mapping), /Duplicate/);
  assert.throws(() => planWeek(saved, preview(stock, returns, extra), mapping), /Duplicate/);
  assert.equal(planWeek(saved, preview(extra), mapping).kind, 'append');
  assert.equal(saved.length, 2);
});
