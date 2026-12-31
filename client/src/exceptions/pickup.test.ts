import test from 'node:test';
import assert from 'node:assert/strict';
import { readSnapshot } from './inventorySnapshot';
import { compareLocations } from './compareLocations';
import { requestedUnits, pickupGap, closestCounts } from './pickup';

async function compare(body: string) {
  const header =
    'SKU,Location,On hand (current),Available (not editable),Committed (not editable),Unavailable (not editable),Incoming (not editable)';
  return compareLocations(
    await readSnapshot(new File([header + '\n' + body], 'sample.csv')),
    '2026-06-14',
    'STOCK',
  );
}
test('compare one positive whole request independently with sellable counts', async () => {
  const rows = await compare('STOCK,A,12,8,3,1,20\nSTOCK,B,7,3,4,0,0');
  assert.deepEqual(
    rows.map((row) => pickupGap(row, 9)),
    [1, 6],
  );
  assert.deepEqual(
    rows.map((row) => pickupGap(row, 8)),
    [0, 5],
  );
  assert.equal(requestedUnits(' '), null);
  assert.equal(requestedUnits(' 009 '), 9);
  for (const text of ['1e2', '1.2', '-1', '0', '9007199254740992', '+5'])
    assert.equal(requestedUnits(text), 'invalid');
});
test('do not promise from impossible or ambiguous counts, even with a positive total', async () => {
  const rows = await compare(
    [
      'STOCK,A,0,-1,1,0,4',
      'STOCK,B,1,1,,,',
      'STOCK,C,2,3,,,',
      'CONTROL,D,1,1,,,',
      'STOCK,E,3,2,2,,',
      'STOCK,F,5,2,1,1,0',
      'STOCK,G,2,2,,,',
      'STOCK,G,2,2,,,',
      'STOCK,H,0,0,,,',
    ].join('\n'),
  );
  assert.deepEqual(
    rows.map((row) => pickupGap(row, 1)),
    [null, 0, null, null, null, null, null, 1],
  );
});

test('retain ties without treating an unverified location as the best option', () => {
  assert.equal(closestCounts([null, null]), null);
  assert.deepEqual(closestCounts([null, 1, 6, 1]), { gap: 1, indices: [1, 3] });
  assert.deepEqual(closestCounts([null, 0, 3, 0]), { gap: 0, indices: [1, 3] });
});
