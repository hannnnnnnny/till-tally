import test from 'node:test';
import assert from 'node:assert/strict';
import { readSnapshot, selectSnapshot } from './inventorySnapshot';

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
