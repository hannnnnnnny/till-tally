import test from 'node:test';
import assert from 'node:assert/strict';
import { parseGuestCsv } from './weeklyCsv';
import { availableFile } from './available';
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
