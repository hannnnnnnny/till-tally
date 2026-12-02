import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { normalizeShopDomain, validateAdminToken } from './shopifyCredentials';

describe('normalizeShopDomain', () => {
  for (const input of [
    'kiwi-goods',
    'Kiwi-Goods.myshopify.com',
    ' https://kiwi-goods.myshopify.com/admin/products?x=1 ',
    'http://kiwi-goods.myshopify.com#top',
  ]) {
    it(`accepts ${JSON.stringify(input)}`, () => {
      assert.deepEqual(normalizeShopDomain(input), {
        ok: true,
        value: 'kiwi-goods.myshopify.com',
      });
    });
  }

  for (const input of [
    '',
    'kiwigoods.co.nz',
    'evil.com/.myshopify.com',
    'kiwi.myshopify.com.evil.com',
    'a.b.myshopify.com',
    '-kiwi.myshopify.com',
    'localhost:4000',
    '169.254.169.254',
    'kiwi@evil.myshopify.com',
    42,
  ]) {
    it(`rejects ${JSON.stringify(input)}`, () => {
      const result = normalizeShopDomain(input);
      assert.equal(result.ok, false);
      if (!result.ok) assert.equal(result.field, 'shopDomain');
    });
  }
});

describe('validateAdminToken', () => {
  it('accepts an Admin API token and trims whitespace', () => {
    const token = `shpat_${'a1'.repeat(16)}`;
    assert.deepEqual(validateAdminToken(` ${token}\n`), { ok: true, value: token });
  });

  for (const input of ['', 'abc', 'shpat_short', 'Bearer shpat_abcdefabcdefabcdef', null]) {
    it(`rejects ${JSON.stringify(input)}`, () => {
      assert.equal(validateAdminToken(input).ok, false);
    });
  }
});
