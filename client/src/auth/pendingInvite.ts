// Keeps an invitation link's token for this browser tab while the person signs in or
// creates an account, so they land back on the invitation afterwards.
const KEY = 'till-tally.pending-invite';

export function savePendingInvite(token: string): void {
  try {
    window.sessionStorage.setItem(KEY, token);
  } catch {
    // Storage can be unavailable (private mode); the user can reopen the email link instead.
  }
}

export function readPendingInvite(): string | null {
  try {
    return window.sessionStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function clearPendingInvite(): void {
  try {
    window.sessionStorage.removeItem(KEY);
  } catch {
    // Nothing to clear when storage is unavailable.
  }
}
