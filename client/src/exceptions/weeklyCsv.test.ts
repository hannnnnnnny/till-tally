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
