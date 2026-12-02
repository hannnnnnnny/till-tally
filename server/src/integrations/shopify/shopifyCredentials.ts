// Only *.myshopify.com hosts are ever contacted, so a connection form can never be used to make the
// server call an arbitrary URL (SSRF).
const STORE_HANDLE = /^[a-z0-9][a-z0-9-]{0,59}$/;
const MYSHOPIFY_SUFFIX = '.myshopify.com';
// Admin API tokens are prefixed shpat_ (custom apps) or shpca_/shppa_ (older app types).
const ADMIN_TOKEN = /^shp[a-z]{2}_[A-Za-z0-9_-]{16,250}$/;

export type CredentialResult<T> =
  | { ok: true; value: T }
  | { ok: false; field: 'shopDomain' | 'accessToken'; message: string };

export function normalizeShopDomain(input: unknown): CredentialResult<string> {
  const invalid = {
    ok: false as const,
    field: 'shopDomain' as const,
    message: 'Enter your store’s myshopify.com address, for example kiwi-goods.myshopify.com',
  };
  if (typeof input !== 'string') return invalid;

  let host = input.trim().toLowerCase();
  host = host.replace(/^https?:\/\//, '');
  host = host.split(/[/?#]/)[0] ?? '';
  if (!host.includes('.')) host = `${host}${MYSHOPIFY_SUFFIX}`;
  if (!host.endsWith(MYSHOPIFY_SUFFIX)) return invalid;

  const handle = host.slice(0, -MYSHOPIFY_SUFFIX.length);
  return STORE_HANDLE.test(handle) ? { ok: true, value: host } : invalid;
}

export function validateAdminToken(input: unknown): CredentialResult<string> {
  const token = typeof input === 'string' ? input.trim() : '';
  if (ADMIN_TOKEN.test(token)) return { ok: true, value: token };
  return {
    ok: false,
    field: 'accessToken',
    message:
      'Paste the Admin API access token from your Shopify custom app (it starts with shpat_)',
  };
}
