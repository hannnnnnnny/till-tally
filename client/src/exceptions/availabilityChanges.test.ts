import assert from 'node:assert/strict';
import test from 'node:test';
import { availableFile, checkAvailable } from './available';
import { parseGuestCsv } from './weeklyCsv';
import { compareAvailability } from './availabilityChanges';
const selection = (text: string, date = '2026-06-21') => {
  const source = availableFile(parseGuestCsv(text, 'inventory'));
  return { date, places: source.locations, rows: checkAvailable(source, source.locations, date) };
};
const start = selection('SKU,Demo North,Demo South\nSTOCK,2,0\nCONTROL,1,3', '2026-06-14');
const end = selection('SKU,Demo South,Demo North\nCONTROL,2,1\nSTOCK,1,1');
test('opposing movements survive a flat total, shuffled rows and reversed columns', () => {
  const { lines } = compareAvailability(start, end, '1');
  assert.deepEqual(
    lines?.map((l) => [l.kind, l.fromLine, l.toLine]),
    [
      ['low', 2, 3],
      ['back', 2, 3],
      ['other', 3, 2],
      ['other', 3, 2],
    ],
  );
  assert.equal(
    compareAvailability(start, end, '0').lines?.some((l) => l.kind === 'low'),
    false,
  );
});
test('a missing side, negative, unassigned or invalid is not a crossing', () => {
  const other = selection(
    'SKU,Demo South,Demo North\nSTOCK,-1,Not stocked\nUNKNOWN,1,0\nCONTROL,x,',
  );
  const lines = compareAvailability(start, other, '1').lines!;
  assert.equal(lines.length, 6);
  assert.ok(lines.every((l) => l.kind === 'verify'));
});
test('reject mixed scopes, equal dates and unsafe thresholds', () => {
  assert.equal(compareAvailability(start, start, '1').error, 'date');
  assert.equal(compareAvailability(end, start, '1').error, 'date');
  assert.equal(
    compareAvailability(start, selection('SKU,Demo South\nSTOCK,3'), '1').error,
    'scope',
  );
  for (const v of ['', '-1', '1.2', '9007199254740993'])
    assert.equal(compareAvailability(start, end, v).error, 'limit');
});
