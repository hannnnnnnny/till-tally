import { after, afterEach, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Role } from '@prisma/client';
import { type Express } from 'express';
import request from 'supertest';
import { prisma } from '../db/prisma';
import { shopifyTransport } from '../integrations/shopify/shopifyClient';
import { getSecretBox } from '../security/secretBox';
import {
  authed,
  createTestApp,
  createUserWithBusiness,
  disconnect,
  resetDatabase,
  type TestUser,
} from './testHarness';

const TOKEN = `shpat_${'c0ffee'.repeat(6)}`;
const realFetch = shopifyTransport.fetch;

function fakeShopify(status = 200): string[] {
  const urls: string[] = [];
  shopifyTransport.fetch = async (input) => {
    urls.push(String(input));
    const body = {
      data: {
        shop: { name: 'Kiwi Goods', currencyCode: 'NZD' },
        currentAppInstallation: {
          accessScopes: ['read_products', 'read_inventory', 'read_orders'].map((handle) => ({
            handle,
          })),
        },
      },
    };
    return new Response(JSON.stringify(body), { status });
  };
  return urls;
}

function path(user: TestUser): string {
  return `/api/businesses/${user.businessId}/integrations/shopify`;
}

describe('Shopify connection (real database)', () => {
  let app: Express;
  let owner: TestUser;
  let viewer: TestUser;

  before(async () => {
    await resetDatabase();
    app = createTestApp();
    owner = await createUserWithBusiness(app, 'ShopOwner');
    const other = await createUserWithBusiness(app, 'ShopViewer');
    const me = await request(app).get('/api/auth/me').set(authed(other)).expect(200);
    await prisma.businessMember.create({
      data: { businessId: owner.businessId, userId: me.body.user.id, role: Role.VIEWER },
    });
    viewer = { token: other.token, businessId: owner.businessId };
  });
  afterEach(() => {
    shopifyTransport.fetch = realFetch;
  });
  after(disconnect);

  it('verifies, stores the token sealed, and never returns it', async () => {
    const urls = fakeShopify();
    const res = await request(app)
      .put(path(owner))
      .set(authed(owner))
      .send({ shopDomain: 'https://Kiwi-Goods.myshopify.com/admin', accessToken: TOKEN })
      .expect(200);

    assert.match(urls[0] ?? '', /^https:\/\/kiwi-goods\.myshopify\.com\/admin\/api\//);
    assert.equal(res.body.connection.shopDomain, 'kiwi-goods.myshopify.com');
    assert.equal(res.body.connection.shopName, 'Kiwi Goods');
    assert.ok(!JSON.stringify(res.body).includes(TOKEN));

    const row = await prisma.shopifyConnection.findUniqueOrThrow({
      where: { businessId: owner.businessId },
    });
    assert.notEqual(row.accessTokenSealed, TOKEN);
    assert.ok(!row.accessTokenSealed.includes(TOKEN));
    assert.equal(getSecretBox().open(row.accessTokenSealed), TOKEN);

    const audit = await prisma.auditEvent.findFirst({
      where: { action: 'integration.shopify_connected' },
    });
    assert.ok(audit && !JSON.stringify(audit.metadata).includes(TOKEN));
  });

  it('lets viewers see the connection but not change it', async () => {
    const res = await request(app).get(path(viewer)).set(authed(viewer)).expect(200);
    assert.equal(res.body.connection.shopName, 'Kiwi Goods');
    assert.equal(res.body.canManage, false);
    assert.ok(!JSON.stringify(res.body).includes('shpat_'));

    await request(app).delete(path(viewer)).set(authed(viewer)).expect(403);
    await request(app)
      .put(path(viewer))
      .set(authed(viewer))
      .send({ shopDomain: 'kiwi-goods', accessToken: TOKEN })
      .expect(403);
  });

  it('rejects other domains without calling out and reports Shopify failures', async () => {
    const urls = fakeShopify(401);
    const bad = await request(app)
      .put(path(owner))
      .set(authed(owner))
      .send({ shopDomain: 'http://169.254.169.254/latest', accessToken: TOKEN })
      .expect(400);
    assert.equal(bad.body.error.details[0].field, 'shopDomain');
    assert.equal(urls.length, 0);

    const rejected = await request(app)
      .put(path(owner))
      .set(authed(owner))
      .send({ shopDomain: 'kiwi-goods', accessToken: TOKEN })
      .expect(422);
    assert.equal(rejected.body.error.code, 'SHOPIFY_INVALID_TOKEN');
  });

  it('hides the workspace from outsiders', async () => {
    const outsider = await createUserWithBusiness(app, 'ShopOutsider');
    await request(app).get(path(owner)).set(authed(outsider, owner.businessId)).expect(404);
  });

  it('disconnects and deletes the stored token immediately', async () => {
    await request(app).delete(path(owner)).set(authed(owner)).expect(204);
    assert.equal(await prisma.shopifyConnection.count(), 0);
    const res = await request(app).get(path(owner)).set(authed(owner)).expect(200);
    assert.equal(res.body.connection, null);
    assert.equal(res.body.canManage, true);
  });
});
