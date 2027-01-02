import { stockMinimums } from './minimums';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { assess } from './rules';
import { fields, readWeek } from './weekly';
import { weeklyPreview } from './weeklyCsv';

const read = (path: string) =>
  readWeek(
    weeklyPreview(readFileSync(new URL(path, import.meta.url), 'utf8')),
    Object.fromEntries(fields.map((k) => [k, k])),
  );
const start = read('../../public/samples/week-2026-06-14.csv');
const prior = read('../../public/samples/week-2026-06-07.csv');
test('custom minimums can flag normal and no-lead items without changing standard severity', () => {
  const items = assess([...start, ...prior]);
  const { low, above } = stockMinimums(items, {
    STOCK: '15',
    CONTROL: '40',
    UNKNOWN: '41',
    RETURNS: '0',
  });
  assert.deepEqual(
    low.map((l) => [l.sku, l.difference, l.prior]),
    [
      ['STOCK', -3, 40],
      ['UNKNOWN', -1, 40],
      ['CONTROL', 0, 40],
    ],
  );
  assert.equal(items.find((i) => i.sku === 'CONTROL')?.severity, 'normal');
  assert.equal(above[0].difference, 40);
});
test('zero is tracked, stale, missing and undated counts need verification and gaps never borrow history', () => {
  const partial = read('../../../sample-data/weekly-review/stock-sheet.csv');
  const { low, verify } = stockMinimums(assess([...prior, ...partial]), {
    STOCK: '0',
    CONTROL: '40',
    UNKNOWN: '41',
    RETURNS: '0',
  });
  assert.deepEqual(
    low.map((l) => [l.count, l.prior]),
    [[0, null]],
  );
  assert.deepEqual(
    verify.map((l) => l.sku),
    ['RETURNS', 'UNKNOWN', 'CONTROL'],
  );
  assert.equal(
    stockMinimums(assess([{ ...start[0], snapshot: null }]), { STOCK: '12' }).verify.length,
    1,
  );
});
test('invalid minimums are not silently rounded or counted, blank opts out', () => {
  const result = stockMinimums(assess(start), {
    STOCK: '1.2',
    CONTROL: '-1',
    UNKNOWN: '9007199254740993',
    RETURNS: ' ',
  });
  assert.deepEqual(result.invalid, ['STOCK', 'UNKNOWN', 'CONTROL']);
  assert.deepEqual([...result.low, ...result.above, ...result.verify], []);
});
