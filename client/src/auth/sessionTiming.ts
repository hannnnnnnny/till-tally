const REFRESH_MARGIN_MS = 60_000;
const MIN_DELAY_MS = 10_000;

// Refresh a minute before the access token expires, but never in a tight loop.
export function msUntilRefresh(expiresAtMs: number, nowMs: number): number {
  return Math.max(MIN_DELAY_MS, expiresAtMs - REFRESH_MARGIN_MS - nowMs);
}

export function needsRefreshNow(expiresAtMs: number, nowMs: number): boolean {
  return nowMs >= expiresAtMs - REFRESH_MARGIN_MS;
}
