import test from 'node:test';
import assert from 'node:assert/strict';
import { zeroHistory } from './zeroHistory';
import type { WeeklyRow } from './weekly';
const count = (week: string, stock: number | null): WeeklyRow => ({
  sku: 'STOCK',
  stock,
  week,
  snapshot: week,
  row: 2,
  lead: 7,
  shipped: 0,
  returned: 0,
  sales: 0,
  refunds: 0,
  cogs: null,
});
const a = count('2026-06-14', 12),
  b = count('2026-06-21', 0),
  c = count('2026-07-05', 0);
test('latest earlier positive comes from dated observations, not later or mismatched counts', () => {
  const rows = [
    c,
    count('2026-07-12', 8),
    { ...count('2026-06-28', 15), snapshot: b.week },
    a,
    b,
    count('2026-06-07', 40),
  ];
  assert.deepEqual(zeroHistory(rows, 'STOCK', c.week), { positive: a, zeros: 2, sundays: 3 });
  assert.deepEqual(zeroHistory(rows, 'STOCK', b.week), { positive: a, zeros: 1, sundays: 1 });
  assert.deepEqual(zeroHistory([a, b, c, count('2026-06-28', null)], 'STOCK', c.week)?.zeros, 2);
});
test('require explicit current zero and a positive history for this SKU', () => {
  for (const r of [{ ...a, sku: 'RETURNS' }, { ...a, snapshot: null }, { ...a, stock: null }, b])
    assert.equal(zeroHistory([r, c], 'STOCK', c.week), null);
  for (const r of [
    { ...c, stock: null },
    { ...c, stock: 1 },
    { ...c, snapshot: b.week },
  ])
    assert.equal(zeroHistory([a, r], 'STOCK', c.week), null);
});
