import { after, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { type Express } from 'express';
import { strFromU8, unzipSync } from 'fflate';
import request from 'supertest';
import { prisma } from '../db/prisma';
import { getEmailSender, type MemoryEmailSender } from '../email/emailSender';
import {
  authed,
  createTestApp,
  createUserWithBusiness,
  disconnect,
  importSampleCsv,
  resetDatabase,
} from './testHarness';

const outbox = getEmailSender() as MemoryEmailSender;

function binary(response: request.Response, callback: (error: Error | null, body: Buffer) => void) {
  const chunks: Buffer[] = [];
  response.on('data', (chunk: Buffer) => chunks.push(chunk));
  response.on('end', () => callback(null, Buffer.concat(chunks)));
}

describe('data export and deletion (real database)', () => {
  let app: Express;

  before(async () => {
    await resetDatabase();
    app = createTestApp();
  });
  beforeEach(() => {
    outbox.sent.length = 0;
  });
  after(disconnect);

  it('exports workspace data as a ZIP of import-compatible, formula-safe CSVs', async () => {
    const owner = await createUserWithBusiness(app, 'Exporter');
    const outsider = await createUserWithBusiness(app, 'Snoop');
    await importSampleCsv(app, owner, 'products', 'products.csv');
    await importSampleCsv(app, owner, 'orders', 'orders_with_items.csv');
    await prisma.product.updateMany({
      where: { businessId: owner.businessId, sku: 'WJ-001' },
      data: { name: '=HYPERLINK("http://evil")' },
    });

    const response = await request(app)
      .get(`/api/businesses/${owner.businessId}/export`)
      .set(authed(owner))
      .buffer(true)
      .parse(binary)
      .expect(200);
    const files = unzipSync(new Uint8Array(response.body as Buffer));
    const read = (name: string) => strFromU8(files[name] ?? new Uint8Array());

    assert.match(response.headers['content-disposition'] ?? '', /attachment; filename="tilltally-/);
    assert.deepEqual(Object.keys(files).sort(), [
      'README.txt',
      'import_history.csv',
      'inventory_snapshots.csv',
      'order_items.csv',
      'orders.csv',
      'products.csv',
      'weekly_reports.csv',
    ]);
    assert.match(
      read('products.csv'),
      /^sku,name,category,vendor,cost_price,current_stock,last_sold_at\n/,
    );
    assert.match(read('products.csv'), /"'=HYPERLINK\(""http:\/\/evil""\)"/);
    assert.equal(read('orders.csv').trim().split('\n').length, 13);
    await request(app)
      .get(`/api/businesses/${owner.businessId}/export`)
      .set(authed(outsider, outsider.businessId))
      .expect(404);
  });

  it('deletes a workspace only for its owner and only with the exact name', async () => {
    const owner = await createUserWithBusiness(app, 'Closer');
    await importSampleCsv(app, owner, 'products', 'products.csv');
    const business = await prisma.business.findUniqueOrThrow({ where: { id: owner.businessId } });
    const url = `/api/businesses/${owner.businessId}`;

    await request(app).delete(url).set(authed(owner)).send({ confirmName: 'nope' }).expect(400);
    await request(app)
      .delete(url)
      .set(authed(owner))
      .send({ confirmName: business.name })
      .expect(204);

    assert.equal(await prisma.product.count({ where: { businessId: owner.businessId } }), 0);
    assert.equal(await prisma.business.count({ where: { id: owner.businessId } }), 0);
  });

  it('exports personal data without secrets', async () => {
    const user = await createUserWithBusiness(app, 'Curious');
    const response = await request(app).get('/api/account/export').set(authed(user)).expect(200);

    assert.match(response.body.email, /^curious-\d+@integration\.test$/);
    assert.equal(response.body.memberships[0].role, 'OWNER');
    assert.ok(Array.isArray(response.body.auditEvents));
    assert.equal(JSON.stringify(response.body).includes('passwordHash'), false);
    assert.equal(JSON.stringify(response.body).includes('$2b$'), false);
  });

  it('deletes the account after confirmation, refusing while it owns shared workspaces', async () => {
    const user = await createUserWithBusiness(app, 'Leaver');
    const teammate = await createUserWithBusiness(app, 'Teammate');
    const me = await request(app).get('/api/auth/me').set(authed(user)).expect(200);
    const teammateId = (await request(app).get('/api/auth/me').set(authed(teammate))).body.user.id;
    await prisma.businessMember.create({
      data: { businessId: user.businessId, userId: teammateId, role: 'VIEWER' },
    });
    const del = (body: object) =>
      request(app).post('/api/account/delete').set(authed(user)).send(body);

    assert.equal((await del({ password: 'IntegrationPass123!', confirm: 'delete' })).status, 400);
    assert.equal((await del({ password: 'wrong-password', confirm: 'DELETE' })).status, 400);
    const blocked = await del({ password: 'IntegrationPass123!', confirm: 'DELETE' });
    assert.equal(blocked.status, 409);
    assert.match(blocked.body.error.message, /Leaver Retail/);

    await prisma.businessMember.deleteMany({
      where: { userId: teammateId, businessId: user.businessId },
    });
    assert.equal((await del({ password: 'IntegrationPass123!', confirm: 'DELETE' })).status, 204);

    assert.equal(await prisma.user.count({ where: { id: me.body.user.id } }), 0);
    assert.equal(await prisma.business.count({ where: { id: user.businessId } }), 0);
    await request(app)
      .post('/api/auth/login')
      .send({ email: me.body.user.email, password: 'IntegrationPass123!' })
      .expect(401);
    assert.ok(outbox.sent.some((email) => /account was deleted/.test(email.subject)));
  });
});
