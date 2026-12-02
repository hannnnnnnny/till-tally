const DEFAULT_API_VERSION = '2026-07';
const API_VERSION_PATTERN = /^\d{4}-(01|04|07|10)$/;
const REQUEST_TIMEOUT_MS = 20_000;

export const REQUIRED_SHOPIFY_SCOPES = ['read_products', 'read_inventory', 'read_orders'] as const;

export type ShopifyErrorCode =
  | 'SHOPIFY_INVALID_TOKEN'
  | 'SHOPIFY_MISSING_SCOPES'
  | 'SHOPIFY_STORE_NOT_FOUND'
  | 'SHOPIFY_RATE_LIMITED'
  | 'SHOPIFY_UNAVAILABLE';

export class ShopifyApiError extends Error {
  constructor(
    readonly code: ShopifyErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'ShopifyApiError';
  }
}

// Indirection so tests can stand in for Shopify without touching the network.
export const shopifyTransport: { fetch: typeof fetch } = {
  fetch: (input, init) => globalThis.fetch(input, init),
};

export function shopifyApiVersion(): string {
  const configured = process.env.SHOPIFY_API_VERSION?.trim();
  return configured && API_VERSION_PATTERN.test(configured) ? configured : DEFAULT_API_VERSION;
}

const STATUS_ERRORS: Record<number, [ShopifyErrorCode, string]> = {
  401: ['SHOPIFY_INVALID_TOKEN', 'Shopify rejected the access token. Check it was copied in full.'],
  402: ['SHOPIFY_UNAVAILABLE', 'This Shopify store is frozen or unpaid.'],
  403: ['SHOPIFY_MISSING_SCOPES', 'The Shopify app is missing permissions TillTally needs.'],
  404: ['SHOPIFY_STORE_NOT_FOUND', 'No Shopify store was found at that address.'],
  423: ['SHOPIFY_UNAVAILABLE', 'This Shopify store is locked.'],
  429: ['SHOPIFY_RATE_LIMITED', 'Shopify is busy. Please try again in a minute.'],
};

type GraphqlBody<T> = {
  data?: T;
  errors?: Array<{ message?: string; extensions?: { code?: string } }>;
};

async function postGraphql(shopDomain: string, token: string, payload: string): Promise<Response> {
  try {
    return await shopifyTransport.fetch(
      `https://${shopDomain}/admin/api/${shopifyApiVersion()}/graphql.json`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          'X-Shopify-Access-Token': token,
        },
        body: payload,
        // A redirect would leave *.myshopify.com, so treat it as a failure instead of following it.
        redirect: 'error',
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      },
    );
  } catch (error) {
    const reason = error instanceof Error ? error.name : 'network error';
    throw new ShopifyApiError('SHOPIFY_UNAVAILABLE', `Could not reach Shopify (${reason}).`);
  }
}

function graphqlError<T>(body: GraphqlBody<T>): ShopifyApiError {
  const codes = (body.errors ?? []).map((error) => error.extensions?.code);
  if (codes.includes('THROTTLED')) {
    return new ShopifyApiError(...(STATUS_ERRORS[429] as [ShopifyErrorCode, string]));
  }
  if (codes.includes('ACCESS_DENIED')) {
    return new ShopifyApiError(...(STATUS_ERRORS[403] as [ShopifyErrorCode, string]));
  }
  return new ShopifyApiError('SHOPIFY_UNAVAILABLE', 'Shopify returned an unexpected error.');
}

export async function shopifyGraphql<T>(
  shopDomain: string,
  token: string,
  query: string,
  variables: Record<string, unknown> = {},
): Promise<T> {
  const response = await postGraphql(shopDomain, token, JSON.stringify({ query, variables }));
  const known = STATUS_ERRORS[response.status];
  if (known) throw new ShopifyApiError(...known);
  if (!response.ok) {
    throw new ShopifyApiError('SHOPIFY_UNAVAILABLE', `Shopify responded with ${response.status}.`);
  }

  let body: GraphqlBody<T>;
  try {
    body = (await response.json()) as GraphqlBody<T>;
  } catch {
    throw new ShopifyApiError(
      'SHOPIFY_UNAVAILABLE',
      'Shopify returned a response we could not read.',
    );
  }
  if (body.errors?.length || !body.data) throw graphqlError(body);
  return body.data;
}

export type VerifiedShop = { shopName: string; currency: string; scopes: string[] };

type VerifyResponse = {
  shop: { name: string; currencyCode: string };
  currentAppInstallation: { accessScopes: Array<{ handle: string }> };
};

const VERIFY_QUERY = `query TillTallyVerify {
  shop { name currencyCode }
  currentAppInstallation { accessScopes { handle } }
}`;

export function missingScopes(granted: readonly string[]): string[] {
  const have = new Set(granted);
  // A write_ scope implies the matching read_ scope.
  return REQUIRED_SHOPIFY_SCOPES.filter(
    (scope) => !have.has(scope) && !have.has(scope.replace('read_', 'write_')),
  );
}

export async function verifyShopifyCredentials(
  shopDomain: string,
  token: string,
): Promise<VerifiedShop> {
  const data = await shopifyGraphql<VerifyResponse>(shopDomain, token, VERIFY_QUERY);
  const scopes = data.currentAppInstallation.accessScopes.map((scope) => scope.handle);
  const missing = missingScopes(scopes);
  if (missing.length > 0) {
    throw new ShopifyApiError(
      'SHOPIFY_MISSING_SCOPES',
      `The Shopify app needs these Admin API scopes: ${missing.join(', ')}.`,
    );
  }
  return { shopName: data.shop.name, currency: data.shop.currencyCode, scopes };
}
