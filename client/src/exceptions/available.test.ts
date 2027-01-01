import test from 'node:test';
import assert from 'node:assert/strict';
import { parseGuestCsv } from './weeklyCsv';
import { hasAvailableColumns, availableFile, checkAvailable } from './available';
const read = (source: string) => availableFile(parseGuestCsv(source, 'inventory'));
test('only explicit sample location headings can be mapped to counts', () => {
  const file = read(
    'Title,SKU,Price,Demo South,Demo North\n"One\nitem",STOCK,100,1,5\n\nCup,RETURNS,7,1,3',
  );
  assert.deepEqual(file.locations, ['Demo South', 'Demo North']);
  assert.deepEqual(
    file.rows.map((x) => x.line),
    [2, 5],
  );
  assert.throws(() => read('SKU,Price\nSTOCK,1'));
  assert.throws(() => read('SKU,Demo A,demo a\nSTOCK,1,2'));
  assert.throws(() => read('SKU,Location,Demo A\nSTOCK,X,1'));
  assert.throws(() => read('SKU,Demo A\nSTOCK,0\n\nSTOCK,3'), /row 4/);
  assert.throws(() => read('SKU,Demo A\nNO,0'), /Row 2/);
});
test('verified quantities stay distinct from missing, unassigned and invalid cells', () => {
  const file = read(
    'SKU,Demo A,Demo B\nSTOCK,Not stocked,0\nRETURNS,,-3\nUNKNOWN,1.5,4\nCONTROL,9007199254740991,1',
  );
  const date = '2026-06-14';
  const result = checkAvailable(file, file.locations, date);
  assert.deepEqual(
    result.map((x) => x.total),
    [null, null, null, 9007199254740992n],
  );
  assert.deepEqual(
    result.flatMap((x) => x.sites.map((y) => y.kind)),
    ['unassigned', 'zero', 'missing', 'negative', 'invalid', 'positive', 'positive', 'positive'],
  );
  assert.deepEqual(
    checkAvailable(file, ['Demo B'], date).map((x) => x.total),
    [0n, -3n, 4n, 1n],
  );
  for (const bad of [[], ['Demo A', 'Demo A'], ['Title']])
    assert.throws(() => checkAvailable(file, bad, date));
  assert.throws(() => checkAvailable(file, file.locations, '2026-02-29'));
});

test('the handoff only offers headings that the location picker can actually use', () => {
  assert.equal(hasAvailableColumns(['SKU', 'Demo South']), true);
  for (const headers of [
    ['SKU', 'Demo !'],
    ['SKU', 'Demo A', 'demo a'],
    ['SKU', 'Demo A', 'On hand (new)'],
    ['SKU', 'Demo A', 'LOCATION'],
  ])
    assert.equal(hasAvailableColumns(headers), false);
});
