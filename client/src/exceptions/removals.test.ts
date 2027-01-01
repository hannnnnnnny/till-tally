import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { removalCsv, readRemovals, reviewRemovals } from './removals';
const text = readFileSync(
  new URL('../../../sample-data/weekly-review/removals.csv', import.meta.url),
  'utf8',
);
test('explicit on-hand removals only, no sale, assignment, duplicate or inferred adjustment', () => {
  const rows = readRemovals(text);
  assert.deepEqual(
    rows.map((x) => x.unit),
    [201n, 201n, null, 0n, 150n, 199n],
  );
  for (const bad of ['-0', '0', '2', '-1.3', '-9007199254740992'])
    assert.throws(() => readRemovals(text.replace('-2,2.01', bad + ',2.01')), /Line 2/);
  for (const bad of ['EX-01', '+EX-02'])
    assert.throws(() => readRemovals(text.replace('EX-02', bad)), /Line 3/);
  for (const [before, after] of [
    ['2.01', '2.019'],
    ['damaged', 'sale'],
    ['Demo South', 'Demo  South'],
    ['2026-06-08', '2026-02-29'],
    ['STOCK', 'OTHER'],
  ])
    assert.throws(() => readRemovals(text.replace(before, after)), /Line 2/);
  assert.throws(() => readRemovals(text.replace('reason', 'sku')), /headers/);
});
test('reason and site filters apply to the viewed UTC week and do not price missing entries', () => {
  const rows = readRemovals(text),
    end = '2026-06-14';
  const all = reviewRemovals(rows, end);
  assert.deepEqual([all.start, all.scope, all.units, all.cost], ['2026-06-08', 5, 7n, null]);
  assert.equal(reviewRemovals(rows, end, '', 'damaged').units, 4n);
  assert.equal(reviewRemovals(rows, end, 'Demo South', 'damaged').cost, 603n);
  assert.equal(reviewRemovals(rows, end, 'Demo South', 'donation').cost, 0n);
  assert.equal(reviewRemovals(rows, '2026-06-07').cost, 1990n);
  assert.equal(reviewRemovals(rows, '2026-06-21').cost, null);
});
test('filtered handoff keeps signed change and unit cost separate from extended cost', () => {
  const week = '2026-06-14';
  const rows = reviewRemovals(readRemovals(text), week, '', 'damaged').selected;
  const csv = removalCsv(rows, week).split('\r\n');
  assert.equal(csv.length, 5);
  assert.equal(csv[1], '2026-06-14,EX-01,2026-06-08,STOCK,Demo South,damaged,-2,2.01,4.02,2');
  assert.equal(csv[3], '2026-06-14,EX-03,2026-06-14,STOCK,Demo North,damaged,-1,,,4');
});
