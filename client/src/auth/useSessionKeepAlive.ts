import { useCallback, useEffect, useRef } from 'react';
import { refreshAccessToken } from './api';
import { msUntilRefresh, needsRefreshNow } from './sessionTiming';

// Matches the server's access token lifetime (auth/session.ts).
const ACCESS_TOKEN_TTL_MS = 15 * 60_000;

// Keeps a signed-in session alive: refreshes shortly before the access token expires and again
// when a sleeping tab becomes visible; ends the session if the refresh token is no longer valid.
export function useSessionKeepAlive(
  accessToken: string | null,
  onRefreshed: (accessToken: string) => void,
  onExpired: () => void,
): void {
  const expiresAt = useRef(0);

  const refresh = useCallback(async () => {
    try {
      const refreshed = await refreshAccessToken();
      onRefreshed(refreshed.accessToken);
    } catch {
      // The refresh cookie expired, was revoked or rotated elsewhere: sign in again.
      onExpired();
    }
  }, [onExpired, onRefreshed]);

  useEffect(() => {
    if (!accessToken) return undefined;
    expiresAt.current = Date.now() + ACCESS_TOKEN_TTL_MS;
    const timer = setTimeout(() => void refresh(), msUntilRefresh(expiresAt.current, Date.now()));
    return () => clearTimeout(timer);
  }, [accessToken, refresh]);

  useEffect(() => {
    if (!accessToken) return undefined;
    const onVisible = () => {
      if (
        document.visibilityState === 'visible' &&
        needsRefreshNow(expiresAt.current, Date.now())
      ) {
        void refresh();
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [accessToken, refresh]);
}
