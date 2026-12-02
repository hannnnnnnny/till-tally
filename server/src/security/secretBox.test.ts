import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { describe, it } from 'node:test';
import { createSecretBox, parseEncryptionKeys } from './secretBox';

const KEY_V1 = randomBytes(32).toString('base64');
const KEY_V2 = randomBytes(32).toString('base64');

describe('secretBox', () => {
  it('round-trips a secret and never stores the plaintext', () => {
    const box = createSecretBox(parseEncryptionKeys(`v1:${KEY_V1}`), 'v1');
    const sealed = box.seal('shpat_super_secret_token');

    assert.equal(sealed.includes('shpat'), false);
    assert.match(sealed, /^v1\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/);
    assert.equal(box.open(sealed), 'shpat_super_secret_token');
  });

  it('uses a fresh IV so equal secrets give different ciphertexts', () => {
    const box = createSecretBox(parseEncryptionKeys(`v1:${KEY_V1}`), 'v1');
    assert.notEqual(box.seal('same'), box.seal('same'));
  });

  it('detects tampering', () => {
    const box = createSecretBox(parseEncryptionKeys(`v1:${KEY_V1}`), 'v1');
    const [version, iv, tag, body] = box.seal('secret').split('.');
    const flipped = `${body?.startsWith('A') ? 'B' : 'A'}${body?.slice(1)}`;

    assert.throws(() => box.open([version, iv, tag, flipped].join('.')), /could not be decrypted/);
  });

  it('decrypts old values after rotating to a new key', () => {
    const keys = parseEncryptionKeys(`v1:${KEY_V1},v2:${KEY_V2}`);
    const oldValue = createSecretBox(keys, 'v1').seal('legacy');
    const rotated = createSecretBox(keys, 'v2');

    assert.equal(rotated.open(oldValue), 'legacy');
    assert.match(rotated.seal('fresh'), /^v2\./);
    assert.equal(rotated.needsRotation(oldValue), true);
  });

  it('refuses unknown key versions and malformed values', () => {
    const box = createSecretBox(parseEncryptionKeys(`v1:${KEY_V1}`), 'v1');
    assert.throws(() => box.open('v9.a.b.c'), /unknown key/);
    assert.throws(() => box.open('not-sealed'), /could not be decrypted/);
  });

  it('validates key configuration', () => {
    assert.throws(() => parseEncryptionKeys(''), /DATA_ENCRYPTION_KEYS/);
    assert.throws(() => parseEncryptionKeys('v1:dG9vLXNob3J0'), /32 bytes/);
    assert.throws(() => createSecretBox(parseEncryptionKeys(`v1:${KEY_V1}`), 'v2'), /v2/);
  });
});
