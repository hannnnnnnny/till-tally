import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  isSupportedCurrency,
  isSupportedTimezone,
  parseWorkspaceSettings,
} from './workspaceSettings';

describe('workspace settings validation', () => {
  it('accepts a partial update and normalises values', () => {
    assert.deepEqual(
      parseWorkspaceSettings({
        name: '  Kiwi Store ',
        currency: 'aud',
        city: '',
        timezone: 'Australia/Sydney',
      }),
      {
        ok: true,
        value: { name: 'Kiwi Store', currency: 'AUD', city: null, timezone: 'Australia/Sydney' },
      },
    );
  });

  it('rejects unknown currencies and time zones with a field name', () => {
    assert.deepEqual(parseWorkspaceSettings({ currency: 'XYZW' }).ok, false);
    const zone = parseWorkspaceSettings({ timezone: 'Mars/Olympus' });
    assert.equal(zone.ok ? null : zone.field, 'timezone');
  });

  it('rejects empty names and over-long text', () => {
    assert.equal(parseWorkspaceSettings({ name: '   ' }).ok, false);
    assert.equal(parseWorkspaceSettings({ city: 'x'.repeat(81) }).ok, false);
    assert.equal(parseWorkspaceSettings({ industry: 42 }).ok, false);
  });

  it('knows real currencies and zones', () => {
    assert.equal(isSupportedCurrency('NZD'), true);
    assert.equal(isSupportedCurrency('nzd'), false);
    assert.equal(isSupportedTimezone('Pacific/Auckland'), true);
    assert.equal(isSupportedTimezone('UTC'), true);
  });
});
