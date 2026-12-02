export const MAX_FAILED_LOGINS = 5;
export const LOCK_DURATION_MS = 15 * 60 * 1000;

export type LoginThrottleState = {
  failedLoginCount: number;
  lockedUntil: Date | null;
};

export function isAccountLocked(state: LoginThrottleState, now: Date): boolean {
  return state.lockedUntil !== null && state.lockedUntil > now;
}

export function minutesUntilUnlock(state: LoginThrottleState, now: Date): number {
  if (!state.lockedUntil) return 0;
  return Math.max(1, Math.ceil((state.lockedUntil.getTime() - now.getTime()) / 60_000));
}

// An expired lock resets the counter, so the user gets a fresh set of attempts afterwards.
export function registerFailedLogin(state: LoginThrottleState, now: Date): LoginThrottleState {
  const lockExpired = state.lockedUntil !== null && state.lockedUntil <= now;
  const failedLoginCount = (lockExpired ? 0 : state.failedLoginCount) + 1;

  return {
    failedLoginCount,
    lockedUntil:
      failedLoginCount >= MAX_FAILED_LOGINS ? new Date(now.getTime() + LOCK_DURATION_MS) : null,
  };
}

export const CLEARED_LOGIN_THROTTLE: LoginThrottleState = {
  failedLoginCount: 0,
  lockedUntil: null,
};
