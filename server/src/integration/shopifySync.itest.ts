import { after, afterEach, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { type Express } from 'express';
import request from 'supertest';
import { prisma } from '../db/prisma';
import { shopifyTransport } from '../integrations/shopify/shopifyClient';
import { runShopifySync } from '../integrations/shopify/shopifySync';
import { getSecretBox } from '../security/secretBox';
import {
  authed,
  createTestApp,
  createUserWithBusiness,
  disconnect,
  resetDatabase,
  type TestUser,
} from './testHarness';

const realFetch = shopifyTransport.fetch;
const noSleep = { sleep: async () => undefined };

type GraphqlRequest = { query: string; variables: { cursor: string | null; query?: string } };

function variantNode(id: string, sku: string | null, stock: number) {
  return {
    legacyResourceId: id,
    sku,
    title: 'Default Title',
    inventoryQuantity: stock,
    product: { title: `Product ${id}`, productType: 'Gifts', vendor: 'Kiwi' },
    inventoryItem: { unitCost: sku ? { amount: '4.00' } : null },
  };
}

function orderNode(name: string, quantity: number, extra: Record<string, unknown> = {}) {
  const amount = (quantity * 10).toFixed(2);
  return {
    id: `gid://shopify/Order/${name.replace(/\D/g, '')}`,
    name,
    processedAt: '2026-11-30T20:00:00Z',
    createdAt: '2026-11-30T20:00:00Z',
    cancelledAt: null,
    test: false,
    currentTotalPriceSet: { shopMoney: { amount } },
    currentTotalDiscountsSet: { shopMoney: { amount: '0.00' } },
    lineItems: {
      pageInfo: { hasNextPage: false },
      nodes: [
        {
          sku: 'MUG-1',
          name: 'Mug',
          currentQuantity: quantity,
          originalUnitPriceSet: { shopMoney: { amount: '10.00' } },
          discountedTotalSet: { shopMoney: { amount } },
          variant: { legacyResourceId: '1' },
        },
      ],
    },
    ...extra,
  };
}

const page = (nodes: unknown[], next: string | null) => ({
  pageInfo: { hasNextPage: next !== null, endCursor: next },
  nodes,
});

function fakeStore(orders: unknown[], requests: GraphqlRequest[]) {
  shopifyTransport.fetch = async (_input, init) => {
    const body = JSON.parse(String(init?.body)) as GraphqlRequest;
    requests.push(body);
    let data: unknown;
    if (body.query.includes('productVariants')) {
      data = {
        productVariants: body.variables.cursor
          ? page([variantNode('2', null, 3)], null)
          : page([variantNode('1', 'MUG-1', 12)], 'cursor-2'),
      };
    } else {
      data = { orders: page(orders, null) };
    }
    return new Response(JSON.stringify({ data }), { status: 200 });
  };
}

describe('Shopify sync (real database)', () => {
  let app: Express;
  let owner: TestUser;

  before(async () => {
    await resetDatabase();
    app = createTestApp();
    owner = await createUserWithBusiness(app, 'SyncOwner');
    await prisma.shopifyConnection.create({
      data: {
        businessId: owner.businessId,
        shopDomain: 'kiwi-goods.myshopify.com',
        shopName: 'Kiwi Goods',
        shopCurrency: 'NZD',
        scopes: ['read_products', 'read_inventory', 'read_orders'],
        accessTokenSealed: getSecretBox().seal(`shpat_${'d'.repeat(32)}`),
      },
    });
  });
  afterEach(() => {
    shopifyTransport.fetch = realFetch;
  });
  after(disconnect);

  it('imports every product page and orders, and records two import jobs', async () => {
    const requests: GraphqlRequest[] = [];
    fakeStore([orderNode('#1001', 2), orderNode('#1002', 1, { test: true })], requests);

    const result = await runShopifySync(owner.businessId, noSleep);
    assert.deepEqual(result, { status: 'succeeded', products: 2, orders: 1, removedOrders: 0 });

    const products = await prisma.product.findMany({
      where: { businessId: owner.businessId },
      orderBy: { sku: 'asc' },
    });
    assert.deepEqual(
      products.map((p) => [p.sku, p.currentStock]),
      [
        ['MUG-1', 12],
        ['shopify-2', 3],
      ],
    );
    const order = await prisma.order.findFirstOrThrow({
      where: { businessId: owner.businessId },
      include: { items: true },
    });
    assert.equal(order.orderNumber, '#1001');
    assert.equal(order.channel, 'SHOPIFY');
    assert.equal(order.orderDate.toISOString().slice(0, 10), '2026-12-01');
    assert.equal(order.items[0]?.costPrice.toFixed(2), '4.00');
    const mug = products.find((p) => p.sku === 'MUG-1');
    assert.equal(mug?.lastSoldAt?.toISOString().slice(0, 10), '2026-12-01');

    const jobs = await prisma.importJob.findMany({ where: { businessId: owner.businessId } });
    assert.deepEqual(jobs.map((job) => job.importType).sort(), ['ORDERS', 'PRODUCTS']);
    const productJob = jobs.find((job) => job.importType === 'PRODUCTS');
    assert.equal(productJob?.status, 'COMPLETED_WITH_WARNINGS');
    const firstOrders = requests.find((r) => r.query.includes('orders('));
    assert.equal(firstOrders?.variables.query, null);
    assert.equal(requests.filter((r) => r.query.includes('productVariants')).length, 2);
  });

  it('fetches only changed orders next time, updating edits and removing cancellations', async () => {
    const requests: GraphqlRequest[] = [];
    fakeStore(
      [orderNode('#1001', 5), orderNode('#1003', 1, { cancelledAt: '2026-12-01T00:00:00Z' })],
      requests,
    );
    await prisma.order.create({
      data: {
        businessId: owner.businessId,
        orderNumber: '#1003',
        channel: 'SHOPIFY',
        shopifyOrderKey: 'kiwi-goods.myshopify.com:gid://shopify/Order/1003',
        orderDate: new Date('2026-11-29T00:00:00Z'),
        totalAmount: '10.00',
      },
    });

    const result = await runShopifySync(owner.businessId, noSleep);
    assert.deepEqual(result, { status: 'succeeded', products: 2, orders: 1, removedOrders: 1 });

    const orderRequest = requests.find((r) => r.query.includes('orders('));
    assert.match(orderRequest?.variables.query ?? '', /^updated_at:>='\d{4}-/);
    const orders = await prisma.order.findMany({
      where: { businessId: owner.businessId },
      include: { items: true },
    });
    assert.deepEqual(
      orders.map((o) => o.orderNumber),
      ['#1001'],
    );
    assert.equal(orders[0]?.items.length, 1);
    assert.equal(orders[0]?.items[0]?.quantity, 5);
  });

  it('preserves known CSV cost and refuses to invent missing order costs', async () => {
    const seeded = await prisma.product.findUniqueOrThrow({
      where: { businessId_sku: { businessId: owner.businessId, sku: 'shopify-2' } },
    });
    assert.equal(seeded.costPrice, null);
    const missing = orderNode('#1004', 1);
    missing.lineItems.nodes[0]!.sku = 'shopify-2';
    missing.lineItems.nodes[0]!.variant.legacyResourceId = '2';
    fakeStore([missing], []);
    const result = await runShopifySync(owner.businessId, noSleep);
    assert.equal(result.status, 'failed');
    if (result.status === 'failed') assert.match(result.message, /Insufficient cost data/);
    assert.equal(
      await prisma.order.count({ where: { businessId: owner.businessId, orderNumber: '#1004' } }),
      0,
    );

    await prisma.product.update({ where: { id: seeded.id }, data: { costPrice: '7.25' } });
    assert.equal((await runShopifySync(owner.businessId, noSleep)).status, 'succeeded');
    const cost = await prisma.product.findUniqueOrThrow({ where: { id: seeded.id } });
    assert.equal(cost.costPrice?.toFixed(2), '7.25');
    const order = await prisma.order.findFirstOrThrow({
      where: { businessId: owner.businessId, orderNumber: '#1004' },
      include: { items: true },
    });
    assert.equal(order.items[0]?.costPrice.toFixed(2), '7.25');
  });

  it('handles a Shopify rename and cancellation without touching a same-number non-Shopify order', async () => {
    const other = await prisma.order.create({
      data: {
        businessId: owner.businessId,
        orderNumber: '#1001',
        orderDate: new Date('2026-11-29T00:00:00Z'),
        totalAmount: '22.00',
        channel: 'OTHER',
        items: {
          create: { sku: 'other', quantity: 1, unitPrice: '22', totalPrice: '22', costPrice: '10' },
        },
      },
    });
    const id = 'gid://shopify/Order/1001';
    fakeStore([orderNode('#9001', 3, { id })], []);
    const update = await runShopifySync(owner.businessId, noSleep);
    assert.equal(update.status, 'succeeded');
    const changed = await prisma.order.findFirstOrThrow({
      where: { businessId: owner.businessId, channel: 'SHOPIFY', orderNumber: '#9001' },
    });
    assert.equal(changed.shopifyOrderKey, `kiwi-goods.myshopify.com:${id}`);
    assert.equal(
      await prisma.order.count({
        where: { businessId: owner.businessId, channel: 'SHOPIFY', orderNumber: '#1001' },
      }),
      0,
    );

    fakeStore([orderNode('#1001', 3, { id, cancelledAt: '2026-12-01T00:00:00Z' })], []);
    assert.deepEqual(await runShopifySync(owner.businessId, noSleep), {
      status: 'succeeded',
      products: 2,
      orders: 0,
      removedOrders: 1,
    });
    const remaining = await prisma.order.findUniqueOrThrow({
      where: { id: other.id },
      include: { items: true },
    });
    assert.equal(remaining.totalAmount.toFixed(2), '22.00');
    assert.equal(remaining.items[0]?.sku, 'other');
    assert.equal(await prisma.order.count({ where: { id: changed.id } }), 0);
  });

  it('allows only one sync at a time per workspace', async () => {
    await prisma.shopifyConnection.update({
      where: { businessId: owner.businessId },
      data: { syncStartedAt: new Date() },
    });
    assert.deepEqual(await runShopifySync(owner.businessId, noSleep), { status: 'busy' });
    await request(app)
      .post(`/api/businesses/${owner.businessId}/integrations/shopify/sync`)
      .set(authed(owner))
      .expect(409);

    await prisma.shopifyConnection.update({
      where: { businessId: owner.businessId },
      data: { syncStartedAt: new Date(Date.now() - 31 * 60 * 1000) },
    });
    fakeStore([], []);
    assert.equal((await runShopifySync(owner.businessId, noSleep)).status, 'succeeded');
  });

  it('records a readable failure when Shopify rejects the token', async () => {
    shopifyTransport.fetch = async () => new Response('{}', { status: 401 });
    const result = await runShopifySync(owner.businessId, noSleep);
    assert.equal(result.status, 'failed');

    const state = await request(app)
      .get(`/api/businesses/${owner.businessId}/integrations/shopify`)
      .set(authed(owner))
      .expect(200);
    assert.equal(state.body.connection.lastSyncStatus, 'FAILED');
    assert.match(state.body.connection.lastSyncError, /reconnect Shopify/i);
    assert.equal(state.body.connection.syncing, false);

    const failedJob = await prisma.importJob.findFirst({
      where: { businessId: owner.businessId, status: 'FAILED' },
    });
    assert.ok(failedJob);
  });

  it('starts a background sync from the API', async () => {
    fakeStore([], []);
    await request(app)
      .post(`/api/businesses/${owner.businessId}/integrations/shopify/sync`)
      .set(authed(owner))
      .expect(202);

    for (let attempt = 0; attempt < 50; attempt += 1) {
      const row = await prisma.shopifyConnection.findUniqueOrThrow({
        where: { businessId: owner.businessId },
      });
      if (!row.syncStartedAt) {
        assert.equal(row.lastSyncStatus, 'SUCCEEDED');
        return;
      }
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    assert.fail('background sync did not finish');
  });
});
