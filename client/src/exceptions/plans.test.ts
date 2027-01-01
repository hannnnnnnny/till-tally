import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { snapshotFromCsv, selectSnapshot } from './inventorySnapshot';
import { parseGuestCsv } from './weeklyCsv';
import { proposedCounts } from './plans';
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
