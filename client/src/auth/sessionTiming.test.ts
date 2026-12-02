import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { msUntilRefresh, needsRefreshNow } from './sessionTiming';

describe('session refresh timing', () => {
  const now = 1_000_000;

  it('refreshes one minute before expiry', () => {
    assert.equal(msUntilRefresh(now + 15 * 60_000, now), 14 * 60_000);
  });

  it('never schedules sooner than ten seconds', () => {
    assert.equal(msUntilRefresh(now + 30_000, now), 10_000);
    assert.equal(msUntilRefresh(now - 60_000, now), 10_000);
  });

  it('flags tokens that are about to expire, e.g. after a laptop wakes up', () => {
    assert.equal(needsRefreshNow(now + 30_000, now), true);
    assert.equal(needsRefreshNow(now + 5 * 60_000, now), false);
  });
});
