export type ShopifyConnection = {
  shopDomain: string;
  shopName: string;
  shopCurrency: string;
  scopes: string[];
  connectedAt: string;
  connectedBy: string | null;
  syncing: boolean;
  lastSyncedAt: string | null;
  lastSyncStatus: 'SUCCEEDED' | 'FAILED' | null;
  lastSyncError: string | null;
};

export type ShopifyConnectionState = {
  connection: ShopifyConnection | null;
  canManage: boolean;
};

export class ShopifyRequestError extends Error {
  constructor(
    message: string,
    readonly field?: 'shopDomain' | 'accessToken',
  ) {
    super(message);
    this.name = 'ShopifyRequestError';
  }
}

type ErrorBody = { error?: { message?: string; details?: Array<{ field?: string }> } };

function shopifyPath(businessId: string): string {
  return `/api/businesses/${encodeURIComponent(businessId)}/integrations/shopify`;
}

async function send(
  method: 'GET' | 'PUT' | 'DELETE' | 'POST',
  businessId: string,
  accessToken: string,
  body?: unknown,
  suffix = '',
): Promise<Response> {
  const response = await fetch(`${shopifyPath(businessId)}${suffix}`, {
    method,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (response.ok) return response;

  const payload = (await response.json().catch(() => ({}))) as ErrorBody;
  const field = payload.error?.details?.[0]?.field;
  throw new ShopifyRequestError(
    payload.error?.message ?? 'Something went wrong. Please try again.',
    field === 'shopDomain' || field === 'accessToken' ? field : undefined,
  );
}

export async function fetchShopifyConnection(
  accessToken: string,
  businessId: string,
): Promise<ShopifyConnectionState> {
  const response = await send('GET', businessId, accessToken);
  return (await response.json()) as ShopifyConnectionState;
}

export async function connectShopify(
  accessToken: string,
  businessId: string,
  values: { shopDomain: string; accessToken: string },
): Promise<ShopifyConnectionState> {
  const response = await send('PUT', businessId, accessToken, values);
  return (await response.json()) as ShopifyConnectionState;
}

export async function disconnectShopify(accessToken: string, businessId: string): Promise<void> {
  await send('DELETE', businessId, accessToken);
}

export async function startShopifySync(accessToken: string, businessId: string): Promise<void> {
  await send('POST', businessId, accessToken, undefined, '/sync');
}
