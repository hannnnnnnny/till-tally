import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { checkBasket, listedSkus } from './basket';
import { readSnapshot } from './inventorySnapshot';

const csv = readFileSync(
  new URL('../../../sample-data/shopify/pickup-together.csv', import.meta.url),
  'utf8',
);
const read = (data = csv) => readSnapshot(new File([data], 'basket.csv'));
const date = '2026-06-14';
const both = { STOCK: '1', CONTROL: '1' };
test('one site must cover every requested SKU even when quantities are split', async () => {
  const file = await read();
  assert.deepEqual(listedSkus(file), ['STOCK', 'RETURNS', 'CONTROL']);
  const split = checkBasket(file, date, both);
  assert.equal(split.kind, 'checked');
  assert.deepEqual(
    split.sites.map((s) => [s.covered, ...s.lines.map((l) => l.gap)]),
    [
      [false, 0, 1],
      [false, 1, 0],
    ],
  );
  const fixed = checkBasket(
    await read(csv.replace('STOCK,Demo B,0,0', 'STOCK,Demo B,1,1')),
    date,
    both,
  );
  assert.equal(fixed.kind, 'checked');
  assert.deepEqual(
    fixed.sites.filter((s) => s.covered).map((s) => s.location),
    ['Demo B'],
  );
});
test('invalid, duplicate and absent lines never yield a false positive', async () => {
  const file = await read(csv + 'CONTROL,Demo B,8,8\n');
  for (const request of ['0', '-1', '2.3', '1e3'])
    assert.equal(checkBasket(file, date, { ...both, RETURNS: request }).kind, 'invalid');
  assert.equal(checkBasket(file, date, { STOCK: '', CONTROL: '1' }).kind, 'incomplete');
  const check = checkBasket(file, date, { RETURNS: '2', CONTROL: '2' });
  assert.equal(check.kind, 'checked');
  assert.deepEqual(
    check.sites.map((s) => s.lines.map((l) => l.gap)),
    [
      [null, 2],
      [0, null],
    ],
  );
  assert.ok(check.sites.every((s) => !s.covered && s.uncertain));
});
