import assert from 'node:assert/strict';
import test from 'node:test';
import { weeklyPreview } from './weeklyCsv';

test('record references count physical lines including blank and quoted lines', () => {
  const preview = weeklyPreview(
    '\uFEFF\r\nsku,note\r\nSTOCK,"two\r\nlines"\r\n  \r\nRETURNS,ok\r\n',
  );
  assert.deepEqual(preview.sourceLines, [3, 6]);
  assert.deepEqual(preview.dataRows, [
    ['STOCK', 'two\nlines'],
    ['RETURNS', 'ok'],
  ]);
  assert.deepEqual(weeklyPreview('a,b\n1,2\n3,4').sourceLines, [2, 3]);
});

test('the first bad width names its line and both counts without dropping trailing fields', () => {
  assert.deepEqual(weeklyPreview('a,b,c\n1,2,').dataRows, [['1', '2', '']]);
  assert.throws(
    () => weeklyPreview('a,b,c\n1,2,\n\n1,2\n1,2,3,4'),
    /Line 4 has 2 columns. Expected 3/,
  );
  assert.throws(() => weeklyPreview('a,b\n1,2,3'), /Line 2 has 3 columns. Expected 2/);
});

test('escaped quotes work and malformed records have a safe start location', () => {
  assert.equal(weeklyPreview('a,b\n1,"say ""yes"""').dataRows[0][1], 'say "yes"');
  assert.throws(
    () => weeklyPreview('a,b\n1,ok\n\n2,"bad\n3,value'),
    /Unclosed quoted field.*line 4/,
  );
  assert.throws(() => weeklyPreview('a,b\n1,"bad"x'), /Invalid CSV quoting.*line 2/);
});

test('only truly blank lines can be skipped without validating a record', () => {
  assert.throws(() => weeklyPreview('a,b,c\n1,2,3\n,\n4,5,6'), /Line 3 has 2 columns/);
  assert.throws(() => weeklyPreview(',,\n1,2,3'), /Missing weekly CSV headers on line 1/);
});

test('quotes embedded in an unquoted value are invalid even with an extra field', () => {
  assert.throws(() => weeklyPreview('a,b,c\n1,2,br"oken'), /Invalid CSV quoting.*line 2/);
  assert.deepEqual(weeklyPreview('a,b,c\n1,2,"a, ""b"""').dataRows, [['1', '2', 'a, "b"']]);
});
