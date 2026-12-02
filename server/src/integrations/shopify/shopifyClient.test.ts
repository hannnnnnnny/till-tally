import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import {
  ShopifyApiError,
  missingScopes,
  shopifyApiVersion,
  shopifyTransport,
  verifyShopifyCredentials,
} from './shopifyClient';

const realFetch = shopifyTransport.fetch;
const TOKEN = `shpat_${'b'.repeat(32)}`;

type Captured = { url: string; init: RequestInit | undefined };

function stubShopify(status: number, body: unknown): Captured[] {
  const calls: Captured[] = [];
  shopifyTransport.fetch = async (input, init) => {
    calls.push({ url: String(input), init });
    return new Response(JSON.stringify(body), { status });
  };
  return calls;
}

const VERIFIED = {
  data: {
    shop: { name: 'Kiwi Goods', currencyCode: 'NZD' },
    currentAppInstallation: {
      accessScopes: [
        { handle: 'read_products' },
        { handle: 'write_inventory' },
        { handle: 'read_orders' },
      ],
    },
  },
};

async function expectShopifyError(code: string): Promise<void> {
  await assert.rejects(verifyShopifyCredentials('kiwi.myshopify.com', TOKEN), (error) => {
    assert.ok(error instanceof ShopifyApiError);
    assert.equal(error.code, code);
    assert.ok(!error.message.includes(TOKEN));
    return true;
  });
}

describe('verifyShopifyCredentials', () => {
  afterEach(() => {
    shopifyTransport.fetch = realFetch;
    delete process.env.SHOPIFY_API_VERSION;
  });

  it('calls only the store’s Admin GraphQL endpoint with the token header', async () => {
    const calls = stubShopify(200, VERIFIED);
    const shop = await verifyShopifyCredentials('kiwi.myshopify.com', TOKEN);

    assert.deepEqual(shop, {
      shopName: 'Kiwi Goods',
      currency: 'NZD',
      scopes: ['read_products', 'write_inventory', 'read_orders'],
    });
    assert.equal(
      calls[0]?.url,
      `https://kiwi.myshopify.com/admin/api/${shopifyApiVersion()}/graphql.json`,
    );
    const headers = calls[0]?.init?.headers as Record<string, string>;
    assert.equal(headers['X-Shopify-Access-Token'], TOKEN);
    assert.equal(calls[0]?.init?.redirect, 'error');
  });

  it('maps HTTP failures to readable codes', async () => {
    stubShopify(401, { errors: '[API] Invalid API key or access token' });
    await expectShopifyError('SHOPIFY_INVALID_TOKEN');
    stubShopify(404, {});
    await expectShopifyError('SHOPIFY_STORE_NOT_FOUND');
    stubShopify(503, {});
    await expectShopifyError('SHOPIFY_UNAVAILABLE');
  });

  it('maps GraphQL throttling and missing scopes', async () => {
    stubShopify(200, { errors: [{ message: 'Throttled', extensions: { code: 'THROTTLED' } }] });
    await expectShopifyError('SHOPIFY_RATE_LIMITED');

    stubShopify(200, {
      data: {
        ...VERIFIED.data,
        currentAppInstallation: { accessScopes: [{ handle: 'read_products' }] },
      },
    });
    await assert.rejects(
      verifyShopifyCredentials('kiwi.myshopify.com', TOKEN),
      /read_inventory, read_orders/,
    );
  });

  it('reports network failures without leaking details', async () => {
    shopifyTransport.fetch = async () => {
      throw new TypeError(`fetch failed for ${TOKEN}`);
    };
    await expectShopifyError('SHOPIFY_UNAVAILABLE');
  });

  it('only accepts well-formed API versions from the environment', () => {
    process.env.SHOPIFY_API_VERSION = '2026-10';
    assert.equal(shopifyApiVersion(), '2026-10');
    process.env.SHOPIFY_API_VERSION = '../../evil';
    assert.equal(shopifyApiVersion(), '2026-07');
  });
});

describe('missingScopes', () => {
  it('treats write scopes as covering read scopes', () => {
    assert.deepEqual(missingScopes(['write_products', 'read_orders']), ['read_inventory']);
  });
});
