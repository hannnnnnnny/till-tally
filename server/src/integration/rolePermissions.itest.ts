import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Role } from '@prisma/client';
import { type Express } from 'express';
import request from 'supertest';
import { prisma } from '../db/prisma';
import {
  authed,
  createTestApp,
  createUserWithBusiness,
  disconnect,
  importSampleCsv,
  resetDatabase,
  type TestUser,
} from './testHarness';

const PLAN = {
  schemaVersion: 1,
  metrics: ['revenue'],
  dimensions: ['channel'],
  dateRange: { from: '2026-06-01', to: '2026-06-30', timezone: 'Pacific/Auckland' },
  filters: [],
  sort: [{ field: 'revenue', direction: 'desc' }],
  limit: 31,
  chart: { type: 'bar' },
};

const SMALL_CSV = Buffer.from('sku,name,cost_price\nROLE-1,Role Mug,4\n');

describe('role permissions (real database)', () => {
  let app: Express;
  let owner: TestUser;
  const members: Partial<Record<Role, TestUser>> = {};

  before(async () => {
    await resetDatabase();
    app = createTestApp();
    owner = await createUserWithBusiness(app, 'RoleOwner');
    await importSampleCsv(app, owner, 'products', 'products.csv');
    for (const role of [Role.VIEWER, Role.ANALYST, Role.ADMIN]) {
      const user = await createUserWithBusiness(app, `Role${role}`);
      const me = await request(app).get('/api/auth/me').set(authed(user)).expect(200);
      await prisma.businessMember.create({
        data: { businessId: owner.businessId, userId: me.body.user.id, role },
      });
      members[role] = { token: user.token, businessId: owner.businessId };
    }
    members[Role.OWNER] = owner;
  });

  after(disconnect);

  const actions: Record<string, (user: TestUser) => Promise<number>> = {
    read: async (user) =>
      (await request(app).get('/api/products/performance').set(authed(user))).status,
    import: async (user) =>
      (
        await request(app)
          .post('/api/import/products')
          .set(authed(user))
          .attach('file', SMALL_CSV, { filename: 'p.csv', contentType: 'text/csv' })
      ).status,
    generateReport: async (user) =>
      (await request(app).post('/api/reports/weekly/generate').set(authed(user)).send({})).status,
    saveReport: async (user) =>
      (
        await request(app)
          .post('/api/analytics/saved-reports')
          .set(authed(user))
          .send({ name: 'Role check', plan: PLAN, source: 'local' })
      ).status,
    listReports: async (user) =>
      (await request(app).get('/api/analytics/saved-reports').set(authed(user))).status,
    export: async (user) =>
      (await request(app).get(`/api/businesses/${owner.businessId}/export`).set(authed(user)))
        .status,
  };

  const expected: Record<Role, Record<string, number>> = {
    VIEWER: {
      read: 200,
      import: 403,
      generateReport: 403,
      saveReport: 403,
      listReports: 200,
      export: 403,
    },
    ANALYST: {
      read: 200,
      import: 403,
      generateReport: 201,
      saveReport: 201,
      listReports: 200,
      export: 403,
    },
    ADMIN: {
      read: 200,
      import: 201,
      generateReport: 201,
      saveReport: 201,
      listReports: 200,
      export: 200,
    },
    OWNER: {
      read: 200,
      import: 201,
      generateReport: 201,
      saveReport: 201,
      listReports: 200,
      export: 200,
    },
  };

  for (const role of Object.values(Role)) {
    it(`enforces the permission matrix for ${role}`, async () => {
      const user = members[role];
      assert.ok(user);
      const actual: Record<string, number> = {};
      for (const [name, action] of Object.entries(actions)) {
        actual[name] = await action(user);
      }
      assert.deepEqual(actual, expected[role]);
    });
  }

  it('lets only the owner delete the workspace', async () => {
    const business = await prisma.business.findUniqueOrThrow({ where: { id: owner.businessId } });
    const attempt = (user: TestUser) =>
      request(app)
        .delete(`/api/businesses/${owner.businessId}`)
        .set(authed(user))
        .send({ confirmName: business.name });

    const admin = members[Role.ADMIN];
    assert.ok(admin);
    assert.equal((await attempt(admin)).status, 403);
    assert.equal((await attempt(owner)).status, 204);
  });
});
