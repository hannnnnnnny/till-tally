const LINK_TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

export function readLinkToken(search: string): string | null {
  const token = new URLSearchParams(search).get('token');
  return token && LINK_TOKEN_PATTERN.test(token) ? token : null;
}

// Removes the one-time token from the address bar and history once it has been read, so it
// is not left in bookmarks, screenshots or shared links. Safe to call repeatedly.
export function stripLinkTokenFromAddressBar(location: Location, history: History): void {
  const url = new URL(location.href);

  if (url.searchParams.has('token')) {
    url.searchParams.delete('token');
    history.replaceState(history.state, '', `${url.pathname}${url.search}${url.hash}`);
  }
}

export function takeLinkTokenFromLocation(location: Location, history: History): string | null {
  const token = readLinkToken(location.search);
  stripLinkTokenFromAddressBar(location, history);
  return token;
}
