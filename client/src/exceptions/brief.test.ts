import { marginSnapshot } from './marginSnapshot';
import assert from 'node:assert/strict';
import test from 'node:test';
import { currentTotals, weeklyBrief, weekTotals } from './brief';
import { summaryText } from './briefText';
import { assess } from './rules';
import { catalog, type WeeklyRow } from './weekly';

function period(week: string, changes: Partial<WeeklyRow> = {}) {
  return catalog.map((sku, index) => ({
    sku,
    week,
    row: index + 2,
    shipped: 28,
    returned: 0,
    stock: 40,
    snapshot: week,
    lead: 7,
    sales: 50,
    refunds: 0,
    cogs: 25,
    ...(index === 0 ? changes : {}),
  }));
}
const prior = period('2026-06-07');
const latest = (changes?: Partial<WeeklyRow>) => period('2026-06-14', changes);
const compare = (rows: WeeklyRow[], earlier = prior) => weeklyBrief(assess([...rows, ...earlier]));

test('v1 compares exact cents and ranks losses at the inclusive threshold', () => {
  const result = compare(latest({ sales: 60.01, refunds: 10, cogs: 35.01 }));
  assert.equal(result.net, 1n);
  assert.equal(result.profit, -1000n);
  assert.equal(result.review, true);
  assert.equal(result.pairs[0].sku, catalog[0]);
  assert.equal(compare(latest({ sales: 60.01, refunds: 10, cogs: 35 })).review, false);
  assert.equal(compare(latest()).review, false);
  assert.equal(compare(latest({ cogs: 45 })).review, false);
});

test('zero and negative prior profit use a dollar floor and absolute baseline', () => {
  const zero = period('2026-06-07', { cogs: 125 });
  assert.equal(compare(latest({ sales: 51, cogs: 126.99 }), zero).review, false);
  assert.equal(compare(latest({ sales: 51, cogs: 127 }), zero).review, true);
  const loss = period('2026-06-07', { cogs: 225 });
  assert.equal(compare(latest({ sales: 51, cogs: 235 }), loss).review, false);
  assert.equal(compare(latest({ sales: 51, cogs: 236 }), loss).review, true);
});

test('missing costs keep net sales and measured SKU profits available', () => {
  const result = compare(latest({ sales: 55, cogs: null }));
  assert.equal(result.net, 500n);
  assert.equal(result.profit, null);
  assert.equal(result.currentProfit, null);
  assert.equal(result.breakdown, null);
  assert.equal(result.previousProfit, 10000n);
  assert.equal(result.pairs[0].profit, 0n);
  assert.equal(result.review, false);
});

test('partial coverage uses the same SKUs and never bridges a missing week', () => {
  const result = compare(latest({ sales: 60, cogs: 50 }).slice(0, 2));
  assert.equal(result.previousNet, 10000n);
  assert.equal(result.net, 1000n);
  assert.equal(result.profit, -1500n);
  assert.equal(result.review, false);
  assert.deepEqual(result.excluded, catalog.slice(2));
  assert.equal(result.breakdown, null);
  assert.equal(compare(period('2026-06-21')).pairs.length, 0);
  assert.equal(compare(latest(), []).pairs.length, 0);
});

test('a gap still permits independent latest-week totals', () => {
  const rows = period('2026-06-21', { cogs: null, refunds: 2.02 });
  const assessments = assess([...prior, ...rows]);
  assert.equal(weeklyBrief(assessments).pairs.length, 0);
  assert.deepEqual(currentTotals(assessments), { count: 4, net: 19798n, profit: null });
});

test('profit checks use signed cents and retain every equally negative contribution', () => {
  const tied = compare(latest({ sales: 65.01, refunds: 15, cogs: 40 }));
  assert.deepEqual(tied.breakdown?.checks, ['refunds', 'net COGS']);
  assert.equal(tied.breakdown?.lowest, -1500n);
  const costs = compare(latest({ sales: 65.01, refunds: 15, cogs: 40.01 }));
  assert.deepEqual(costs.breakdown?.checks, ['net COGS']);
  const fallingSales = latest({ sales: 30, refunds: 0, cogs: 20 });
  fallingSales[1].sales = 71;
  fallingSales[1].cogs = 46;
  const result = compare(fallingSales);
  assert.deepEqual(result.breakdown?.checks, ['discounted sales']);
  assert.deepEqual(
    result.breakdown?.components.map((part) => part.amount),
    [-2000n, 0n, 500n],
  );
});

test('stock risk alone cannot authorize a profit check, even with a warning on another SKU', () => {
  const rows = latest({ stock: 12, cogs: 29 });
  const stockOnly = compare(rows);
  assert.equal(stockOnly.pairs[0].profit, -400n);
  assert.equal(stockOnly.breakdown, null);

  rows[1].returned = 4;
  assert.equal(compare(rows).breakdown, null);
  rows[0].returned = 4;
  assert.deepEqual(compare(rows).breakdown?.checks, ['net COGS']);
});

test('combined stock and margin alerts still require full coverage and costs', () => {
  const rows = latest({ stock: 12, cogs: 30 });
  assert.deepEqual(compare(rows).breakdown?.checks, ['net COGS']);
  assert.equal(compare(rows.slice(0, 2)).breakdown, null);
  rows[1].cogs = null;
  assert.equal(compare(rows).breakdown, null);
});

test('the largest eligible loss wins without moving the ranking or borrowing a warning', () => {
  const rows = latest({ sales: 20, cogs: 10 });
  rows[1].cogs = 31;
  rows[2].cogs = 34;
  const result = compare(rows);
  assert.equal(result.review, false);
  assert.equal(result.pairs[0].sku, catalog[0]);
  assert.equal(result.followUp?.sku, catalog[2]);
  assert.equal(result.breakdown?.lowest, -900n);
  rows[3].cogs = null;
  assert.equal(compare(rows).followUp, undefined);
  assert.equal(compare(rows.slice(0, 3)).followUp, undefined);
});

test('a business review requires non-rising sales and both materiality floors', () => {
  assert.equal(compare(latest({ cogs: 34.99 })).business, null);
  assert.ok(compare(latest({ cogs: 35 })).business);
  assert.ok(compare(latest({ sales: 40 })).business);
  assert.equal(compare(latest({ sales: 50.01, cogs: 36 })).business, null);
  const zero = period('2026-06-07', { cogs: 125 });
  assert.equal(compare(latest({ cogs: 125.99 }), zero).business, null);
  assert.ok(compare(latest({ cogs: 126 }), zero).business);
  const loss = period('2026-06-07', { cogs: 225 });
  assert.equal(compare(latest({ cogs: 234.99 }), loss).business, null);
  assert.ok(compare(latest({ cogs: 235 }), loss).business);
});

test('business bridge reconciles offsets in cents and requires costs across all four pairs', () => {
  const rows = latest({ sales: 54.01, refunds: 14.01, cogs: 27 });
  rows[1].sales = 47;
  rows[1].cogs = 21;
  const result = compare(rows);
  const parts = result.business!.components.map((part) => part.amount);
  assert.deepEqual(parts, [101n, -1401n, 200n]);
  assert.equal(
    parts.reduce((a, b) => a + b),
    result.profit,
  );
  assert.deepEqual(result.business?.checks, ['refunds']);
  assert.equal(compare(rows.slice(0, 2)).business, null);
  rows[2].cogs = null;
  assert.equal(compare(rows).business, null);
  const tie = compare(latest({ sales: 45, refunds: 5 }));
  assert.deepEqual(tie.business?.checks, ['discounted sales', 'refunds']);
});

test('a skipped Sunday and two disjoint weeks are distinct empty comparisons', () => {
  const skipped = compare(period('2026-06-21'));
  assert.equal(skipped.hasPrior, false);
  const disjoint = compare(latest().slice(0, 2), prior.slice(2));
  assert.equal(disjoint.hasPrior, true);
  assert.equal(disjoint.pairs.length, 0);
});

test('missing products go on the list for each date that lacks them', () => {
  const result = compare(latest().slice(1, 3), prior.slice(0, 2));
  assert.deepEqual(result.missingRows, [
    { week: '2026-06-07', skus: [catalog[2], catalog[3]] },
    { week: '2026-06-14', skus: [catalog[0], catalog[3]] },
  ]);
  assert.equal(result.previousNet, 5000n);
  assert.equal(result.pairs.length, 1);
});

test('cost gaps reference only measured periods, preserving zeros and latest-only rows', () => {
  const rows = latest({ cogs: null });
  const earlier = period('2026-06-07', { cogs: null });
  rows[1].cogs = 0;
  assert.deepEqual(compare(rows, earlier).missingCosts, [earlier[0], rows[0]]);
  assert.deepEqual(compare(rows, []).missingCosts, [rows[0]]);
  assert.equal(compare(latest({ cogs: 0 })).missingCosts.length, 0);
});

function handoff(rows: WeeklyRow[]) {
  const items = assess([...prior, ...rows]);
  return summaryText(weeklyBrief(items), currentTotals(items), items[0].priorWeek, items[0].week);
}

test('summary keeps partial changes scoped and omits unsupported findings', () => {
  const text = handoff(latest({ cogs: null }).slice(0, 2));
  assert.ok(text.includes('Matched only · 2/4 SKUs'));
  assert.match(text, /Net sales change \$0.00/);
  assert.match(text, /Gross profit change Unavailable/);
  assert.ok(text.includes('Check missing net COGS · ' + catalog[0] + ' 2026-06-14 (CSV row 2)'));
  assert.doesNotMatch(text, /follow-up|Overall|on_hand/);
});

test('summary follows the actionable product without including raw source data', () => {
  const rows = latest({ sales: 20, cogs: 10 });
  rows[1].cogs = 34;
  const text = handoff(rows);
  assert.ok(text.includes('Product follow-up · ' + catalog[1]));
  assert.ok(text.includes('Check net COGS · contribution to profit −$9.00'));
  assert.doesNotMatch(text, /STOCK|shipped|on_hand|snapshot_date|row 3/);
});

test('history uses the exact Sunday and SKU regardless of import order', () => {
  const first = period('2025-12-28');
  const middle = period('2026-01-04');
  const current = period('2026-01-11');
  const older = period('2025-12-21');
  const find = (rows: WeeklyRow[]) =>
    assess([...current, ...older, ...middle, ...rows]).find((a) => a.sku === catalog[0])!;
  assert.equal(find(first).earlier, first[0]);
  assert.equal(find([]).earlierWeek, '2025-12-28');
  assert.equal(find([]).hasEarlierWeek, false);
  assert.equal(find([]).earlier, undefined);
  assert.equal(find(first.slice(1)).hasEarlierWeek, true);
  assert.equal(find(first.slice(1)).earlier, undefined);
  assert.equal(weeklyBrief(assess([...current, ...first, ...older])).pairs.length, 0);
});

function historyCase(first: number | null, last: number | null, middle: number | null = 25) {
  const rows = [
    ...period('2026-05-31', { cogs: first }),
    ...period('2026-06-07', { cogs: middle }),
    ...latest({ cogs: last }),
  ];
  return compare(rows, []).pairs.find((pair) => pair.sku === catalog[0])!.history;
}
test('profit directions use cents, with recovery only on an actual increase after a decline', () => {
  const repeat = historyCase(24.99, 25.01);
  assert.equal(repeat?.kind, 'repeat');
  assert.deepEqual(
    repeat.points.map((p) => p.delta),
    [null, -1n, -1n],
  );
  assert.equal(historyCase(25, 26)?.kind, 'new');
  assert.equal(historyCase(26, 26)?.kind, 'new');
  assert.equal(historyCase(24, 24.99)?.kind, 'recovering');
  assert.equal(historyCase(24, 25)?.kind, 'stabilized');
  assert.equal(historyCase(26, 24), null);
  assert.equal(historyCase(0, 55)?.kind, 'repeat');
  assert.equal(historyCase(55, 70, 60)?.kind, 'repeat');
});

test('limited history never removes a supported two-week action or invents missing profit', () => {
  const now = latest({ cogs: 35 });
  const older = period('2026-05-31', { cogs: null });
  for (const [rows, reason] of [
    [[], /No weekly rows for 2026-05-31/],
    [older.slice(1), /No STOCK row for 2026-05-31/],
    [older, /Missing net COGS.*2026-05-31.*row 2/],
  ] as const) {
    const result = compare([...now, ...rows]);
    assert.equal(result.breakdown?.lowest, -1000n);
    const history = result.followUp?.history;
    assert.equal(history?.kind, 'limited');
    assert.match(history.reason, reason);
  }
  assert.equal(historyCase(24, null), null);
  assert.equal(historyCase(24, 26, null), null);
  assert.equal(compare([...older, ...now.slice(0, 2)]).followUp, undefined);
});

test('the handoff includes signed changes only for a supported active decline', () => {
  const now = latest({ cogs: 35 });
  const copy = (cogs: number | null) => handoff([...period('2026-05-31', { cogs }), ...now]);
  assert.match(copy(20), /Repeat decline.*2026-06-07 −\$5.00 and 2026-06-14 −\$10.00/);
  assert.match(copy(25), /New decline.*2026-06-07 \$0.00/);
  assert.doesNotMatch(copy(null), /Repeat decline|New decline|Recovering|CSV row/);
  assert.match(copy(null), /Check net COGS/);
});

test('complete business arithmetic survives cancelling cents without creating an action', () => {
  const result = compare(latest({ sales: 50.01, refunds: 1.23, cogs: 23.77 }));
  assert.deepEqual(
    result.bridge?.components.map((c) => c.amount),
    [1n, -123n, 123n],
  );
  assert.equal(result.profit, 1n);
  assert.equal(result.business, null);
  assert.equal(compare(latest({ cogs: null })).bridge, null);
  assert.equal(compare(latest().slice(1)).bridge, null);
  assert.ok(compare(latest({ cogs: 0 })).bridge);
});
test('weekly receipt uses only supplied rows and treats missing cost differently from zero', () => {
  const rows = latest({ sales: 0.29, refunds: 0.11, cogs: 0 }).slice(0, 1);
  assert.deepEqual(weekTotals(rows), { count: 1, net: 18n, profit: 18n });
  assert.deepEqual(weekTotals(latest({ sales: 0.29, refunds: 0.11, cogs: null }).slice(0, 1)), {
    count: 1,
    net: 18n,
    profit: null,
  });
});

test('equal losses use exact cents and a stable eligible SKU without extending the thresholds', () => {
  const rows = latest({ cogs: 35 });
  rows[1].cogs = 35;
  rows[2].sales = 90;
  for (const order of [rows, [...rows].reverse()]) {
    const b = compare(order);
    assert.equal(b.followUp?.sku, 'RETURNS');
    assert.deepEqual(b.equalLosses, ['STOCK']);
  }
  rows[0].cogs = 35.01;
  assert.equal(compare(rows).followUp?.sku, 'STOCK');
  assert.deepEqual(compare(rows).equalLosses, []);
  assert.deepEqual(compare(latest()).equalLosses, []);
  assert.deepEqual(compare(rows.slice(0, 2)).equalLosses, []);
  assert.deepEqual(compare(latest({ cogs: null })).equalLosses, []);
});

test('a positive business week still shares the tied product check and exact comparison scope', () => {
  const rows = latest({ cogs: 35 });
  rows[1].cogs = 35;
  rows[2].sales = 100.01;
  const text = handoff(rows.reverse());
  assert.match(text, /Comparison · 2026-06-07 → 2026-06-14 · 4\/4 SKUs matched/);
  assert.ok(text.includes('Gross profit change +$30.01'));
  assert.ok(text.includes('RETURNS tied with STOCK'));
  assert.ok(text.includes('Verify net COGS against cost records'));
  assert.doesNotMatch(text, /had the largest/);
});
test('partial and latest-only handoffs never extrapolate across the catalog', () => {
  const partial = handoff(latest({ sales: 60.01 }).slice(0, 2));
  assert.ok(partial.includes('Matched only · 2/4 SKUs'));
  assert.ok(partial.includes('Gross profit change +$10.01'));
  assert.doesNotMatch(partial, /Overall|follow-up/);
  const solo = handoff(period('2026-06-21').slice(0, 1));
  assert.ok(solo.includes('Latest week only · 1/4 SKUs reported · 2026-06-21'));
  assert.ok(solo.includes('Net sales $50.00 · Gross profit $25.00'));
  assert.ok(solo.includes('Import the week ending 2026-06-14'));
  assert.doesNotMatch(solo, /Comparison|change|Unavailable/);
});

test('stabilized requires three measured weeks and a real decline before a flat result', () => {
  const stable = historyCase(59.99, 60, 60);
  assert.equal(stable?.kind, 'stabilized');
  assert.deepEqual(
    stable.points.map((p) => [p.profit, p.delta]),
    [
      [-999n, null],
      [-1000n, -1n],
      [-1000n, 0n],
    ],
  );
  assert.equal(historyCase(25, 25), null);
  assert.equal(historyCase(26, 25), null);
  assert.equal(historyCase(null, 25), null);
  assert.equal(historyCase(24, null), null);
  assert.equal(historyCase(24, 25, null), null);
  assert.ok(compare(latest()).pairs.every((p) => !p.history));
});

test('handoff reports missing earlier cost with its own line while keeping measured zeros', () => {
  const items = assess([...period('2026-06-07', { cogs: null, row: 12 }), ...latest({ cogs: 0 })]);
  const copy = summaryText(
    weeklyBrief(items),
    currentTotals(items),
    items[0].priorWeek,
    items[0].week,
  );
  assert.match(copy, /4\/4 SKUs matched/);
  assert.match(copy, /Gross profit change Unavailable/);
  assert.ok(copy.includes('STOCK 2026-06-07 (CSV row 12)'));
  assert.doesNotMatch(copy, /2026-06-14 \(CSV row/);
  assert.ok(handoff(latest()).includes('Gross profit change $0.00'));
  const only = handoff(period('2026-06-21', { sales: 0, cogs: 0 }).slice(0, 1));
  assert.ok(only.includes('Net sales $0.00 · Gross profit $0.00'));
  assert.doesNotMatch(only, /Unavailable|CSV row/);
});

test('returns rank by exact movement independent of gross profit and red priority', () => {
  const rows = latest({ stock: 0, returned: 4, cogs: 20 });
  rows[1].returned = 4;
  assert.equal(compare(rows).profit, 500n);
  assert.equal(compare(rows).followUp, undefined);
  assert.equal(compare(rows).returnCheck?.sku, 'RETURNS');
  rows[1].shipped = 29;
  assert.equal(compare(rows).returnCheck?.sku, 'STOCK');
  assert.equal(compare(latest({ returned: 4, cogs: null })).returnCheck?.sku, 'STOCK');
  assert.equal(compare(latest({ returned: 4, cogs: 35 })).returnCheck, undefined);
  assert.equal(compare(latest({ returned: 4, shipped: 19 })).returnCheck, undefined);
  assert.equal(compare(latest()).returnCheck, undefined);
  assert.equal(weeklyBrief(assess([])).returnCheck, undefined);
});

test('handoff prioritizes risks then records independent returns in the viewed period', () => {
  const rows = latest({ stock: 0, returned: 4 });
  rows[3].stock = 24;
  const items = assess([...prior, ...rows]);
  const brief = weeklyBrief(items);
  const text = summaryText(brief, currentTotals(items), '2026-06-07', '2026-06-14', '2026-06-21');
  assert.deepEqual(
    brief.stockRisks.map((a) => a.sku),
    ['STOCK', 'CONTROL'],
  );
  assert.match(
    text,
    /STOCK.*7 days short · 28 units.*\nStock risk · CONTROL.*1 day short · 4 units/,
  );
  assert.match(text, /Check recorded returns · STOCK · \+14.29 pp/);
  assert.match(text, /Review delivery records/);
  assert.doesNotMatch(text, /next delivery date|Product follow-up/);
  rows[3].stock = 0;
  assert.deepEqual(
    compare(rows).stockRisks.map((a) => a.sku),
    ['CONTROL', 'STOCK'],
  );
});

test('reported-week amounts include extra SKUs without changing paired movement', () => {
  const rows = latest({ sales: 55.01, cogs: 20 }).slice(0, 2);
  rows[1].cogs = 0;
  const b = compare(rows, prior.slice(0, 1));
  assert.deepEqual(b.reported, { count: 2, net: 10501n, profit: 8501n });
  assert.equal(b.net, 501n);
  assert.equal(b.profit, 1001n);
  assert.equal(b.currentProfit, 3501n);
  assert.equal(b.review, false);
  assert.equal(b.followUp, undefined);
  assert.equal(compare(rows).reported, null);
  assert.equal(compare(rows, []).reported, null);
  assert.equal(weeklyBrief([]).reported, null);
});

test('unpaired missing COGS changes only reported profit and keeps its source', () => {
  const only = prior.slice(0, 1);
  const extra: WeeklyRow = { ...latest()[1], row: 8, cogs: null, source: 'Session correction' };
  const items = assess([...only, latest()[0], extra]);
  const brief = weeklyBrief(items);
  assert.deepEqual(brief.reportedGaps, [extra]);
  assert.deepEqual(brief.missingCosts, []);
  assert.equal(brief.profit, 0n);
  assert.equal(brief.reported?.profit, null);
  const copy = summaryText(brief, currentTotals(items), items[0].priorWeek, items[0].week);
  assert.ok(copy.includes('Gross profit change $0.00'));
  assert.ok(
    copy.includes('Reported 2026-06-14 · 2/4 SKUs · Net sales $100.00 · Gross profit Unavailable'),
  );
  assert.match(copy, /Unmatched.*RETURNS.*CSV row 8 · Session correction/);
  assert.equal(compare([extra], []).reportedGaps.length, 0);
  assert.equal(compare([{ ...extra, cogs: 0 }, latest()[0]], only).reportedGaps.length, 0);
});

test('only a dated zero without calculable cover gets the separate count check', () => {
  for (const row of [{ lead: null }, { shipped: 0 }]) {
    const rows = latest({ stock: 0, ...row });
    assert.equal(compare(rows).zeroCounts[0].sku, 'STOCK');
    assert.match(handoff(rows), /0 on hand on 2026-06-14.*Cover unavailable/);
    assert.doesNotMatch(handoff(rows), /days short/);
  }
  for (const row of [{ stock: null }, { stock: 0, snapshot: null }, { stock: 0 }]) {
    assert.deepEqual(compare(latest(row)).zeroCounts, []);
  }
});

test('store growth discloses tied dollar losses at constant margin without manufacturing a warning', () => {
  const rows = latest({ sales: 40, cogs: 20 });
  Object.assign(rows[1], { sales: 40, cogs: 20 });
  rows[2].sales = 70;
  assert.equal(compare(rows).followUp, undefined);
  assert.deepEqual(
    compare(rows).offsetLosses.map((l) => l.pair.sku),
    ['RETURNS', 'STOCK'],
  );
  assert.ok(
    handoff(rows).includes(
      'STOCK gross profit −$5.00 despite higher store gross profit. Check discounted sales (−$10.00)',
    ),
  );
  assert.deepEqual(compare(rows.slice(0, 3)).offsetLosses, []);
  rows[3].cogs = null;
  assert.deepEqual(compare(rows).offsetLosses, []);
});

test('disjoint handoff requests only the missing rows from each file without a fake change', () => {
  const items = assess([...prior.slice(0, 2), ...latest().slice(2)]);
  const copy = summaryText(
    weeklyBrief(items),
    currentTotals(items),
    items[0].priorWeek,
    items[0].week,
  );
  assert.match(
    copy,
    /Add rows for 2026-06-07 · UNKNOWN, CONTROL. Add rows for 2026-06-14 · STOCK, RETURNS/,
  );
  assert.doesNotMatch(copy, /profit change/);
});

test('earlier unpaired cost gaps retain their source without tainting the comparison', () => {
  const earlier = period('2026-06-07', { cogs: null, row: 8 });
  const items = assess([...earlier, ...latest().slice(1)]);
  const brief = weeklyBrief(items);
  assert.deepEqual(brief.priorGaps, [earlier[0]]);
  assert.equal(brief.profit, 0n);
  assert.match(
    summaryText(brief, currentTotals(items), items[0].priorWeek, items[0].week),
    /Unmatched · Check net COGS for STOCK · 2026-06-07 · CSV row 8/,
  );
});

test('a margin drop survives rising dollars and red stock priority', () => {
  const rows = latest({ sales: 100, cogs: 60, stock: 0 });
  assert.equal(compare(rows).profit, 1500n);
  assert.match(handoff(rows), /Check gross margin · STOCK · −10.00 pp/);
  rows[0].cogs = null;
  assert.doesNotMatch(handoff(rows), /Check gross margin/);
});

test('reported losses include unpaired rows and never infer missing weeks or costs', () => {
  const only = period('2026-06-14', { sales: 0, refunds: 1.01, cogs: 0 })[0];
  const rows = marginSnapshot(assess([...prior.slice(1), only]));
  assert.equal(rows.length, 1);
  assert.equal(rows[0].profit, -101n);
  assert.match(rows[0].result, /Gross margin Unavailable/);
  assert.match(rows[0].action ?? '', /refund dates/);
  for (const cogs of [null, 0]) {
    const [item] = marginSnapshot(assess([{ ...only, refunds: 0, cogs }]));
    assert.equal(item.profit, cogs === null ? null : 0n);
    assert.equal(item.action, null);
  }
});
