import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  CLEARED_LOGIN_THROTTLE,
  isAccountLocked,
  LOCK_DURATION_MS,
  minutesUntilUnlock,
  registerFailedLogin,
} from './loginThrottle';

const NOW = new Date('2026-12-02T10:00:00.000Z');

describe('login throttle', () => {
  it('locks the account on the fifth consecutive failure', () => {
    let state = CLEARED_LOGIN_THROTTLE;
    for (let attempt = 1; attempt <= 4; attempt += 1) {
      state = registerFailedLogin(state, NOW);
      assert.equal(isAccountLocked(state, NOW), false, `attempt ${attempt}`);
    }

    state = registerFailedLogin(state, NOW);

    assert.equal(isAccountLocked(state, NOW), true);
    assert.equal(state.lockedUntil?.getTime(), NOW.getTime() + LOCK_DURATION_MS);
    assert.equal(minutesUntilUnlock(state, NOW), 15);
  });

  it('unlocks after the lock period and restarts the counter', () => {
    const locked = { failedLoginCount: 5, lockedUntil: new Date(NOW.getTime() + 1000) };
    const later = new Date(NOW.getTime() + LOCK_DURATION_MS);

    assert.equal(isAccountLocked(locked, later), false);
    assert.deepEqual(registerFailedLogin(locked, later), {
      failedLoginCount: 1,
      lockedUntil: null,
    });
  });

  it('reports at least one minute while locked', () => {
    const almostDone = { failedLoginCount: 5, lockedUntil: new Date(NOW.getTime() + 5_000) };
    assert.equal(minutesUntilUnlock(almostDone, NOW), 1);
  });
});
