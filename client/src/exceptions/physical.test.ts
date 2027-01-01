import test from 'node:test';
import assert from 'node:assert/strict';
import { physicalReview } from './physical';
import { selectSnapshot, snapshotFromCsv } from './inventorySnapshot';
import { parseGuestCsv } from './weeklyCsv';
const roster = selectSnapshot(
  snapshotFromCsv(
    parseGuestCsv(
      'SKU,Location,On hand (current),Available (not editable)\nSTOCK,A,0,0\nSTOCK,B,2,2\n\nRETURNS,A,4,0',
      'inventory',
    ),
  ),
  'A',
  '2026-06-14',
);
test('count review covers only selected lines, leaving even recorded zero unverified', () => {
  const open = physicalReview(roster, {});
  assert.deepEqual(
    open.outstanding.map((x) => x.line),
    [2, 5],
  );
  assert.equal(open.differences.length, 0);
  const counted = physicalReview(roster, { STOCK: '0', RETURNS: '0' });
  assert.deepEqual(counted.outstanding, []);
  assert.deepEqual(
    counted.differences.map((x) => [x.sku, x.difference]),
    [['RETURNS', -4n]],
  );
  assert.equal(roster[1].onHand, 4);
});
test('unusable measurements remain outstanding and differences use exact integers', () => {
  for (const input of [' ', '-2', '1.5', '9e1', '9007199254740992']) {
    const result = physicalReview(roster, { STOCK: input });
    assert.equal(result.outstanding.length, 2);
    assert.equal(result.items[0].invalid, true);
    assert.equal(result.items[0].difference, null);
  }
  const large = physicalReview([{ ...roster[0], onHand: -Number.MAX_SAFE_INTEGER }], {
    STOCK: String(Number.MAX_SAFE_INTEGER),
  });
  assert.equal(large.differences[0].difference, 18014398509481982n);
});
