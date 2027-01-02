import test from 'node:test';
import assert from 'node:assert/strict';
import { promotion } from './promotion';
test('the same promotion can cross cost on only some items, missing is not free', () => {
  const quotes = {
    STOCK: { price: '20', cost: '16' },
    UNKNOWN: { price: '20', cost: '' },
    RETURNS: { price: '20', cost: '0' },
    CONTROL: { price: '20', cost: '15' },
  };
  assert.deepEqual(
    promotion(quotes, '25')?.map((r) => [r.sku, r.profit]),
    [
      ['STOCK', -100n],
      ['UNKNOWN', null],
      ['CONTROL', 0n],
      ['RETURNS', 1500n],
    ],
  );
  assert.equal(promotion(quotes, '20')?.find((r) => r.sku === 'STOCK')?.profit, 0n);
});
test('exact unit discount rounds half up and handles zero remaining price', () => {
  const quotes = { CONTROL: { price: '0.05', cost: '0.01' } };
  assert.equal(promotion(quotes, '10')?.[0].after, 4n);
  assert.equal(promotion(quotes, '9.99')?.[0].after, 5n);
  assert.equal(promotion(quotes, '100')?.[0].profit, -1n);
  assert.equal(
    promotion({ CONTROL: { price: '999999999999.99', cost: '0' } }, '50')?.[0].after,
    49999999999999n,
  );
});
test('blank pairs are excluded, partial or malformed quotes cannot create profit', () => {
  for (const v of ['-1', '1.111', '1e2', '100.01', '', '9007199254740993'])
    assert.equal(promotion({}, v), null);
  assert.deepEqual(promotion({ CONTROL: { price: '', cost: ' ' } }, '0'), []);
  assert.equal(promotion({ CONTROL: { price: '0.001', cost: '1' } }, '10')?.[0].profit, null);
});
