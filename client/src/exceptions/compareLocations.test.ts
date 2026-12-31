import test from 'node:test';
import assert from 'node:assert/strict';
import { compareLocations, locationTotals } from './compareLocations';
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

test('file totals require complete unique locations and retain signed counts beyond safe number sums', async () => {
  const sum = async (body: string) =>
    locationTotals(compareLocations(await load(body), date, 'STOCK'));
  assert.deepEqual(await sum('STOCK,A,4,-3\nSTOCK,B,420,5'), { onHand: 424n, available: 2n });
  assert.deepEqual(await sum('STOCK,B,9007199254740991,5\nSTOCK,A,2,0'), {
    onHand: 9007199254740993n,
    available: 5n,
  });
  for (const rest of ['CONTROL,B,2,1', 'STOCK,B,2,1\nSTOCK,B,2,1', 'STOCK,B,2,']) {
    assert.equal(await sum('STOCK,A,4,3\n' + rest), null);
  }
});
