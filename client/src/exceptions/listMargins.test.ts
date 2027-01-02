import test from 'node:test';
import assert from 'node:assert/strict';
import { listMargins } from './listMargins';
test('40 percent gross margin allows 60 percent cost share without writing missing costs', () => {
  const inputs = { STOCK: { price: '30', cost: '18' }, CONTROL: { price: '40', cost: '' } };
  assert.deepEqual(
    listMargins(inputs, '40')?.map((l) => [l.ceiling, l.meets]),
    [
      [1800n, true],
      [2400n, null],
    ],
  );
  assert.deepEqual(
    listMargins(inputs, '60')?.map((l) => [l.ceiling, l.meets]),
    [
      [1200n, false],
      [1600n, null],
    ],
  );
  assert.equal(inputs.CONTROL.cost, '');
});
test('rank by exact price margin even when displayed values round to the goal', () => {
  const items = {
    STOCK: { price: '1000', cost: '600.01' },
    RETURNS: { price: '1000', cost: '600' },
    CONTROL: { price: '30.01', cost: '18.01' },
  };
  assert.deepEqual(
    listMargins(items, '40')?.map((l) => [l.sku, l.meets, l.ceiling]),
    [
      ['RETURNS', true, 60000n],
      ['STOCK', false, 60000n],
      ['CONTROL', false, 1800n],
    ],
  );
});
test('zero price, zero cost, zero and full margin goals remain distinct', () => {
  const items = { STOCK: { price: '0', cost: '0' }, CONTROL: { price: '2', cost: '0' } };
  assert.deepEqual(
    listMargins(items, '100')?.map((l) => [l.meets, l.ceiling]),
    [
      [true, 0n],
      [null, null],
    ],
  );
  assert.equal(listMargins(items, '0')?.[0].ceiling, 200n);
  for (const value of ['', '-1', '99.999', '100.01']) assert.equal(listMargins(items, value), null);
});
