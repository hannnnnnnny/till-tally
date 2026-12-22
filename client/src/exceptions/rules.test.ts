import assert from 'node:assert/strict';
import test from 'node:test';
import { assess } from './rules';
import type { WeeklyRow } from './weekly';
const row: WeeklyRow = {
  sku: 'CONTROL',
  week: '2026-06-14',
  shipped: 28,
  returned: 0,
  sales: 280,
  refunds: 0,
  cogs: 140,
  stock: 40,
  snapshot: '2026-06-14',
  lead: 7,
  row: 2,
};
function result(fields: Partial<WeeklyRow>, prior: Partial<WeeklyRow> = {}) {
  return assess([
    { ...row, ...prior, week: '2026-06-07' },
    { ...row, ...fields },
  ])[0];
}
test('strict stock boundary and unknown inputs', () => {
  assert.equal(result({ stock: 12 }).severity, 'red');
  assert.equal(result({ stock: 28 }).severity, 'normal');
  for (const fields of [
    { lead: null },
    { cogs: null },
    { shipped: 0 },
    { snapshot: '2026-06-10' },
    { sales: 0 },
  ])
    assert.equal(result(fields).severity, 'insufficient_data');
});
test('volume and inclusive financial thresholds', () => {
  assert.equal(result({ returned: 2, shipped: 20 }).severity, 'yellow');
  assert.equal(result({ returned: 2, shipped: 19 }).severity, 'insufficient_data');
  assert.equal(result({ cogs: 168 }).severity, 'yellow');
  assert.equal(result({ cogs: 167.99 }).severity, 'normal');
  assert.equal(result({ returned: 4, refunds: 40, cogs: 120 }).findings[2].severity, 'normal');
});

test('exact margin boundary with large integer-cent products', () => {
  assert.equal(
    result({ sales: 10000001.4, cogs: 6000000.84 }, { sales: 10000000.2, cogs: 5000000.1 })
      .severity,
    'yellow',
  );
});

test('stock priority compares rational deficits before the SKU tiebreak', () => {
  const ranks = (a: Partial<WeeklyRow>, z: Partial<WeeklyRow>) =>
    assess([
      { ...row, ...z, sku: 'Z' },
      { ...row, ...a, sku: 'A' },
    ])
      .filter((a) => a.severity === 'red')
      .map((a) => a.sku);
  assert.deepEqual(ranks({ stock: 1, shipped: 3000 }, { stock: 1, shipped: 3001 }), ['Z', 'A']);
  assert.deepEqual(ranks({ stock: 1, shipped: 28 }, { stock: 2, shipped: 56 }), ['A', 'Z']);
  assert.deepEqual(ranks({ stock: 0, lead: 2 }, { stock: 12 }), ['Z', 'A']);
  assert.deepEqual(ranks({ stock: 0, shipped: 0 }, { stock: 0 }), ['Z']);
  assert.deepEqual(ranks({ stock: 28 }, { stock: 7, lead: 1 }), []);
});
