import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { filenameFromDisposition } from './download';

describe('filenameFromDisposition', () => {
  it('reads the attachment file name', () => {
    assert.equal(
      filenameFromDisposition('attachment; filename="tilltally-shop-2026-12-02.zip"', 'x.zip'),
      'tilltally-shop-2026-12-02.zip',
    );
  });

  it('falls back for missing or unsafe names', () => {
    assert.equal(filenameFromDisposition(null, 'export.zip'), 'export.zip');
    assert.equal(
      filenameFromDisposition('attachment; filename="../../etc/passwd"', 'a.zip'),
      'a.zip',
    );
    assert.equal(filenameFromDisposition('attachment; filename="bad name.exe"', 'a.zip'), 'a.zip');
  });
});
