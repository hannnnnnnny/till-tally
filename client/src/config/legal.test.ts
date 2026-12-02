import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createLegalConfig } from './legal';

describe('legal configuration', () => {
  it('marks pages as unreviewed templates by default', () => {
    const config = createLegalConfig({});
    assert.equal(config.reviewed, false);
    assert.equal(config.supportEmail, 'support@example.com');
  });

  it('uses the configured company and a valid support email', () => {
    const config = createLegalConfig({
      VITE_COMPANY_NAME: 'Kiwi Analytics Ltd',
      VITE_SUPPORT_EMAIL: 'help@kiwi.example',
      VITE_LEGAL_REVIEWED: 'true',
    });
    assert.deepEqual(config, {
      companyName: 'Kiwi Analytics Ltd',
      supportEmail: 'help@kiwi.example',
      reviewed: true,
    });
  });

  it('ignores malformed support emails', () => {
    assert.equal(
      createLegalConfig({ VITE_SUPPORT_EMAIL: 'javascript:alert(1)' }).supportEmail,
      'support@example.com',
    );
  });
});
