import test from 'node:test';
import assert from 'node:assert/strict';
import Papa from 'papaparse';
import { physicalCsv } from './physicalCsv';
import { physicalReview } from './physical';
const base = { available: 0, committed: null, unavailable: null, incoming: null, onHand: 4 };
const roster = ['STOCK', 'RETURNS', 'CONTROL', 'UNKNOWN'].map((sku, i) => ({
  ...base,
  sku,
  line: i + 2,
}));
test('count handoff includes omissions, suppresses invalid raw input and keeps a location as text', () => {
  const review = physicalReview(roster, { STOCK: '0', CONTROL: '5', UNKNOWN: '=1+3' });
  const place = '=1+2,"A"';
  const csv = physicalCsv(review, place, '2026-06-14');
  assert.equal(csv.includes('=1+3'), false);
  const result = Papa.parse<string[]>(csv, { skipEmptyLines: true });
  assert.equal(result.errors.length, 0);
  assert.equal(result.data.length, 5);
  assert.equal(result.data[1][1], 'Location: ' + place);
  assert.deepEqual(
    result.data.slice(1).map((x) => x.slice(4)),
    [
      ['4', '0', '-4', 'counted_zero'],
      ['4', '', '', 'not_counted'],
      ['4', '5', '1', 'counted'],
      ['4', '', '', 'invalid'],
    ],
  );
});
