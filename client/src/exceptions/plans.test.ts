import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { snapshotFromCsv, selectSnapshot } from './inventorySnapshot';
import { parseGuestCsv } from './weeklyCsv';
import { proposedCounts, followUp } from './plans';
const fixture = (name: string) =>
  readFileSync(new URL('../../../sample-data/shopify/' + name + '.csv', import.meta.url), 'utf8');
const parse = (csv: string) => snapshotFromCsv(parseGuestCsv(csv, 'inventory'));
const plan = fixture('planned'),
  south = 'Demo South',
  day = '2026-06-14';
test('new is a separate proposal, including zero and no-op changes', () => {
  const file = parse(plan);
  const before = selectSnapshot(file, south, day);
  const items = proposedCounts(file, south);
  assert.deepEqual(
    items.map((x) => [x.target, x.difference]),
    [
      [0, -8n],
      [7, 3n],
      [3, 0n],
      [null, null],
    ],
  );
  assert.equal(items[3].invalid, false);
  assert.deepEqual(selectSnapshot(file, south, day), before);
  assert.equal(before[0].onHand, 8);
  for (const bad of ['1.5', '1e3', '=1+1', '9007199254740992']) {
    const row = proposedCounts(parse(plan.replace('5,8,0', '5,8,' + bad)), south)[0];
    assert.equal(row.invalid, true);
    assert.equal(row.difference, null);
  }
});
test('read-back uses the later current count for one exact site and SKU, preserving both lines', () => {
  const source = parse(plan),
    text = fixture('observed'),
    later = parse(text);
  const compare = (csv: string) => followUp(source, south, day, parse(csv), '2026-06-15');
  assert.deepEqual(
    compare(text).map((x) => [x.sku, x.line, x.observed?.line, x.outcome, x.remaining]),
    [
      ['STOCK', 2, 4, 'unchanged', 8n],
      ['RETURNS', 3, 2, 'match', 0n],
      ['CONTROL', 4, undefined, 'missing', null],
    ],
  );
  assert.equal(compare(text.replace('5,8,', '5,6,0'))[0].outcome, 'other');
  assert.throws(() => compare(text + 'STOCK,Demo South,5,0,\n'), /row 6/);
  assert.throws(() => compare(text.replaceAll(south, 'Elsewhere')), /location/);
  assert.throws(() => followUp(source, south, day, later, '2026-06-13'), /precede/);
  assert.throws(() => followUp(source, south, day, later, '2026-06-31'), /date/);
});
