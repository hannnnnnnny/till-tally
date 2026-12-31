import test from 'node:test';
import assert from 'node:assert/strict';
import { compareLocations } from './compareLocations';
import { readSnapshot, selectSnapshot } from './inventorySnapshot';

const date = '2026-06-14';
async function load(rows: string) {
  return readSnapshot(
    new File(['SKU,Location,On hand (current),Available (not editable)\n' + rows], 'stock.csv'),
  );
}

test('location evidence isolates missing, duplicate and invalid counts for one SKU', async () => {
  const file = await load(
    'STOCK,A,8,5\nCONTROL,B,1,1\nSTOCK,C,2,1\nSTOCK,C,2,1\nSTOCK,D,,3\nSTOCK,E,0,0\nCONTROL,E,x,0',
  );
  const rows = compareLocations(file, date, 'STOCK');
  assert.deepEqual(
    rows.map((r) => [r.location, r.kind, r.counts?.available]),
    [
      ['A', 'count', 5],
      ['B', 'missing', undefined],
      ['C', 'invalid', undefined],
      ['D', 'invalid', undefined],
      ['E', 'count', 0],
    ],
  );
  assert.match(rows[2].error?.message ?? '', /Duplicate SKU.*5/);
  assert.equal(rows[4].counts?.line, 7);
  assert.equal(selectSnapshot(file, 'A', date).length, 1);
});
