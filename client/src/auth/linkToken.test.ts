import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { readLinkToken, takeLinkTokenFromLocation } from './linkToken';

const TOKEN = 'a'.repeat(20) + 'B'.repeat(20) + '-_9';

describe('readLinkToken', () => {
  it('accepts a 43-character base64url token', () => {
    assert.equal(readLinkToken(`?token=${TOKEN}`), TOKEN);
  });

  it('rejects missing, short or malformed tokens', () => {
    assert.equal(readLinkToken(''), null);
    assert.equal(readLinkToken('?token=abc'), null);
    assert.equal(readLinkToken(`?token=${TOKEN.slice(0, 42)}%3C`), null);
  });
});

describe('takeLinkTokenFromLocation', () => {
  it('returns the token and strips it from the address bar, keeping other params', () => {
    const replaced: string[] = [];
    const location = {
      href: `https://app.example/reset-password?token=${TOKEN}&from=email#top`,
      search: `?token=${TOKEN}&from=email`,
    } as Location;
    const history = {
      state: null,
      replaceState: (_state: unknown, _title: string, url: string) => replaced.push(url),
    } as unknown as History;

    assert.equal(takeLinkTokenFromLocation(location, history), TOKEN);
    assert.deepEqual(replaced, ['/reset-password?from=email#top']);
  });
});
