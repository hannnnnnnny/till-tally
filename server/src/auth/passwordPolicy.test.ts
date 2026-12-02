import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { validatePassword } from './passwordPolicy';

describe('validatePassword', () => {
  it('accepts a long, uncommon passphrase', () => {
    assert.equal(validatePassword('copper-kettle-harbour-42', 'sam@shop.test'), null);
  });

  it('requires at least 10 characters', () => {
    assert.match(validatePassword('Short1!', 'a@b.test') ?? '', /at least 10 characters/);
  });

  it('rejects passwords longer than bcrypt can verify (72 bytes)', () => {
    assert.match(validatePassword('a'.repeat(73), 'a@b.test') ?? '', /too long/);
    assert.match(validatePassword('密'.repeat(25), 'a@b.test') ?? '', /too long/);
  });

  it('rejects common passwords regardless of case', () => {
    for (const password of [
      'password123',
      'Password123',
      '1234567890',
      'qwertyuiop',
      'iloveyou12',
    ]) {
      assert.match(validatePassword(password, 'a@b.test') ?? '', /too common/, password);
    }
  });

  it('rejects a single repeated character or a simple sequence', () => {
    assert.match(validatePassword('aaaaaaaaaaaa', 'a@b.test') ?? '', /too easy to guess/);
    assert.match(validatePassword('abcdefghijk', 'a@b.test') ?? '', /too easy to guess/);
  });

  it('rejects passwords containing the email name', () => {
    assert.match(
      validatePassword('harbourshop-2026', 'harbourshop@example.test') ?? '',
      /email address/,
    );
  });
});
