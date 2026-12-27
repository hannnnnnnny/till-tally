import assert from 'node:assert/strict';
import test from 'node:test';
import { rateText } from './rates';
import { assess, gapLabel } from './rules';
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

test('exposure labels do not round small deficits to zero or report unsafe units', () => {
  const gap = (r: Partial<WeeklyRow>) => result(r).findings[0].shortfall;
  assert.equal(gapLabel(gap({ stock: 12 })!), '4 days short · 16 units');
  assert.equal(gapLabel(gap({ stock: 0 })!), '7 days short · 28 units');
  assert.equal(gapLabel(gap({ stock: 4, lead: 1, shipped: 29 })!), '0.03 days short · 0.1 units');
  assert.equal(
    gapLabel(gap({ stock: 999, lead: 1, shipped: 6994 })!),
    '<0.01 days short · 0.1 units',
  );
  assert.equal(
    gapLabel(gap({ stock: 199, shipped: 1400, lead: 2 })!),
    '1.01 days short · 201 units',
  );
  assert.equal(gapLabel(gap({ stock: 6, shipped: 7 })!), '1 day short · 1 unit');
  assert.equal(gap({ stock: 28 }), undefined);
  assert.equal(gap({ shipped: 0, stock: 0 }), undefined);
  assert.doesNotMatch(gapLabel(gap({ stock: 0, lead: 1e10, shipped: 1e10 })!), /unit/);
});

test('diagnostics distinguish stale, blank, insufficient and measured zero', () => {
  const [stock, returns, margin] = result(
    { stock: null, lead: null, snapshot: '2026-06-12', shipped: 18, cogs: 0 },
    { cogs: null, shipped: 19 },
  ).findings;
  assert.match(stock.explanation, /2026-06-14.*on-hand.*2026-06-12.*lead time/);
  assert.match(returns.explanation, /2026-06-07 · 19 shipped.*2026-06-14 · 18 shipped/);
  assert.match(margin.explanation, /net COGS.*2026-06-07/);
  assert.doesNotMatch(margin.explanation, /06-14/);
  assert.match(result({ sales: 0 }).findings[2].explanation, /Nonpositive.*2026-06-14/);
  assert.match(result({ shipped: 0 }).findings[0].explanation, /zero shipped/);
  assert.match(result({ shipped: 0 }).findings[0].action, /shipment record.*verified zero/);
  assert.match(result({ snapshot: null }).findings[0].explanation, /missing snapshot date/);
  for (const finding of assess([row])[0].findings.slice(1))
    assert.match(finding.explanation, /No matching SKU for 2026-06-07/);
});
test('one red assessment retains the return warning and cost gap', () => {
  const item = result({ stock: 0, returned: 4, cogs: null });
  assert.equal(item.severity, 'red');
  assert.deepEqual(
    item.findings.map((f) => f.severity),
    ['red', 'yellow', 'insufficient_data'],
  );
  assert.ok(result({ cogs: 0 }).findings.every((f) => f.severity === 'normal'));
});

test('return rates keep exact denominators at a rounded threshold', () => {
  const [below, at, above] = [99999, 100000, 100001].map(
    (returned) => result({ returned, shipped: 1000000 }).findings[1],
  );
  for (const finding of [below, at, above])
    assert.equal(rateText(finding.rates!.change, true), '+10.00 pp');
  assert.deepEqual([below.severity, at.severity, above.severity], ['normal', 'yellow', 'yellow']);
  const measured = result({ returned: 35 }).findings[1].rates!;
  assert.equal(rateText(measured.current), '125.00%');
  assert.equal(rateText(measured.change, true), '+125.00 pp');
  assert.equal(result({ shipped: 19 }).findings[1].rates, undefined);
  assert.equal(result({}, { shipped: 19 }).findings[1].rates, undefined);
  assert.equal(
    rateText(result({ returned: 1, shipped: 30000 }).findings[1].rates!.change, true),
    '+<0.01 pp',
  );
});

test('margin evidence keeps negative profits and skips unmeasurable ratios', () => {
  const rates = result({ sales: 500, cogs: 550 }, { sales: 500, cogs: 375 }).findings[2].rates!;
  assert.equal(rateText(rates.prior), '25.00%');
  assert.equal(rateText(rates.current), '−10.00%');
  assert.equal(rateText(rates.change, true), '−35.00 pp');
  assert.equal(rates.current.numerator, -5000n);
  for (const changes of [{ cogs: null }, { refunds: 280 }, { refunds: 281 }]) {
    assert.equal(result(changes).findings[2].rates, undefined);
    assert.equal(result({}, changes).findings[2].rates, undefined);
  }
  assert.equal(rateText(result({ cogs: 0 }).findings[2].rates!.current), '100.00%');
});

test('positive cover below display precision stays distinct from a zero count', () => {
  assert.match(result({ stock: 1, shipped: 2000 }).findings[0].explanation, /<0.01 estimated days/);
  assert.match(result({ stock: 0, shipped: 2000 }).findings[0].explanation, / = 0 estimated days/);
});
