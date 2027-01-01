import test from 'node:test';
import assert from 'node:assert/strict';
import { readSnapshot, selectSnapshot, stockBalance } from './inventorySnapshot';

const header = 'SKU,Location,On hand (current),Available (not editable)';
const read = (csv: string) => readSnapshot(new File([csv], 'counts.csv'));
const north = async (csv: string) => selectSnapshot(await read(csv), 'North', '2026-06-14');

test('inventory counts keep physical source lines after blank and quoted lines', async () => {
  const csv = header + ',note\r\nSTOCK,North,8,5,"a\r\nb"\r\n\r\nRETURNS,North,4,0,';
  assert.deepEqual(
    (await north(csv)).map((r) => r.line),
    [2, 5],
  );
  await assert.rejects(north(csv.replace(',4,0,', ',4,x,')), /Row 5 needs/);
  await assert.rejects(
    readSnapshot(new File([header + '\nSTOCK,No', new Uint8Array([255]), 'th,4,0'], 'counts.csv')),
    /UTF-8/,
  );
});

const states = header + ',Committed (not editable),Unavailable (not editable)';
test('optional allocations respect selected location and distinguish zero from missing', async () => {
  const rows = await north(
    states + '\nSTOCK,North,8,5,2,1\nCONTROL,North,1,1,0,\nSTOCK,South,2,1,wrong,1',
  );
  assert.deepEqual(
    rows.map((r) => [r.committed, r.unavailable]),
    [
      [2, 1],
      [0, null],
    ],
  );
  assert.equal((await north(header + '\nSTOCK,North,8,5'))[0].committed, null);
  await assert.rejects(
    north(states + ',Committed (not editable)\nSTOCK,North,8,5,2,1,2'),
    /exactly one Committed/,
  );
  await assert.rejects(north(states + '\nSTOCK,North,8,5,2,-1'), /Unavailable .*line 2/);
});

test('reconciliation uses signed availability, exact sums and no inferred components', async () => {
  const rows = await north(
    states +
      '\nSTOCK,North,28,12,14,2\nRETURNS,North,4,0,2,1\nUNKNOWN,North,3,-1,4,\nCONTROL,North,0,9007199254740991,2,0',
  );
  assert.deepEqual(rows.map(stockBalance), [
    { sum: 28n, difference: 0n },
    { sum: 3n, difference: 1n },
    null,
    { sum: 9007199254740993n, difference: -9007199254740993n },
  ]);
});

test('incoming is independent of balance, available and edit targets', async () => {
  const fields = states + ',Incoming (not editable),On hand (new)';
  const rows = await north(
    fields + '\nSTOCK,North,8,5,2,1,10,99\nRETURNS,North,8,5,2,1,0,\nCONTROL,North,8,5,2,1,,',
  );
  assert.deepEqual(
    rows.map((r) => r.incoming),
    [10, 0, null],
  );
  for (const row of rows) {
    assert.equal(row.onHand, 8);
    assert.equal(row.available, 5);
    assert.equal(stockBalance(row)?.difference, 0n);
  }
  await assert.rejects(north(fields + '\nSTOCK,North,8,5,2,1,1.5,'), /Incoming .*line 2/);
});

test('inventory header and shape errors name the right source without accepting partial rows', async () => {
  await assert.rejects(read('\n,,,\nSTOCK,North,8,5'), /Missing inventory CSV headers on line 2/);
  await assert.rejects(
    read(header + '\nSTOCK,North,8,5\n\nRETURNS,North,4'),
    /Line 4 has 3 columns/,
  );
});

test('stock-take location names that look identical in a picker cannot select another roster', async () => {
  const single = await read(header + '\nSTOCK,Demo  North,9,9');
  assert.equal(selectSnapshot(single, 'Demo  North', '2026-06-14')[0].onHand, 9);
  await assert.rejects(
    read(header + '\nSTOCK,Demo  North,9,9\nSTOCK,Demo North,1,1'),
    /Ambiguous location spelling on row 3/,
  );
});
