import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { snapshotFromCsv } from './inventorySnapshot';
import { parseGuestCsv } from './weeklyCsv';
import { transferReview } from './transfer';
const csv = readFileSync(
  new URL('../../../sample-data/shopify/transfer.csv', import.meta.url),
  'utf8',
);
const policy = { minimum: '5', maximum: '10', reserve: '3' };
const review = (text = csv, values = policy, source = 'Demo A') =>
  transferReview(
    snapshotFromCsv(parseGuestCsv(text, 'inventory')),
    '2026-06-14',
    'Demo B',
    source,
    values,
  );
test('a strict trigger and a source reserve cap movements independently of source inbound', () => {
  const [stock, control, returns, unknown] = review()!;
  assert.deepEqual(stock.plan, {
    units: 5,
    need: 7,
    spare: 5,
    left: 2,
    afterSource: 3,
    afterDestination: 8,
  });
  assert.deepEqual([stock.a?.line, stock.b?.line], [2, 3]);
  assert.equal(control.plan?.units, 0);
  assert.equal(returns.plan, null);
  assert.equal(unknown.plan, null);
  assert.equal(review(csv, { ...policy, reserve: '1' })?.[0].plan?.units, 7);
  assert.equal(review(csv, { ...policy, reserve: '9' })?.[0].plan?.left, 7);
});
test('hold incomplete, negative, invalid, duplicate or inbound destination lines', () => {
  for (const fields of ['7,3,4,0,1', '7,3,4,0,', '7,3,,0,0', '7,-1,8,0,0', '7,x,4,0,0']) {
    assert.equal(
      review(csv.replace('7,3,4,0,0', fields))?.find((row) => row.sku === 'STOCK')?.plan,
      null,
    );
  }
  assert.equal(
    review(csv + 'STOCK,Demo A,1,1,0,0,0\n')?.find((row) => row.sku === 'STOCK')?.plan,
    null,
  );
});
test('no results for missing or same source and incomplete or inverted policy', () => {
  for (const reserve of ['', '-1', '1.1', '9007199254740992'])
    assert.equal(review(csv, { ...policy, reserve }), null);
  assert.equal(review(csv, { ...policy, maximum: '4' }), null);
  for (const source of ['', 'Demo B', 'other']) assert.equal(review(csv, policy, source), null);
});
