import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { type Express } from 'express';
import request from 'supertest';
import { prisma } from '../db/prisma';
import {
  authed,
  createTestApp,
  createUserWithBusiness,
  disconnect,
  resetDatabase,
} from './testHarness';

describe('onboarding (real database)', () => {
  let app: Express;

  before(async () => {
    await resetDatabase();
    app = createTestApp();
  });
  after(disconnect);

  it('reports progress and fills an empty workspace with sample data once', async () => {
    const owner = await createUserWithBusiness(app, 'Starter');
    const progress = () =>
      request(app)
        .get(`/api/businesses/${owner.businessId}/onboarding`)
        .set(authed(owner))
        .expect(200);

    assert.deepEqual((await progress()).body, {
      emailVerified: false,
      hasData: false,
      hasTeam: false,
      canImport: true,
      canInvite: true,
    });

    const loaded = await request(app)
      .post(`/api/businesses/${owner.businessId}/sample-data`)
      .set(authed(owner))
      .expect(201);
    const summary = await request(app).get('/api/dashboard/summary').set(authed(owner)).expect(200);

    assert.equal(loaded.body.products, 10);
    assert.ok(loaded.body.orders > 100);
    assert.ok(summary.body.kpis.totalSales > 0);
    assert.equal((await progress()).body.hasData, true);
    await request(app)
      .post(`/api/businesses/${owner.businessId}/sample-data`)
      .set(authed(owner))
      .expect(409);
  });

  it('refuses sample data for viewers and hides other workspaces', async () => {
    const owner = await createUserWithBusiness(app, 'Shared');
    const viewer = await createUserWithBusiness(app, 'Watcher');
    const viewerId = (await request(app).get('/api/auth/me').set(authed(viewer))).body.user.id;
    await prisma.businessMember.create({
      data: { businessId: owner.businessId, userId: viewerId, role: 'VIEWER' },
    });

    await request(app)
      .post(`/api/businesses/${owner.businessId}/sample-data`)
      .set(authed(viewer, owner.businessId))
      .expect(403);
    const outsider = await createUserWithBusiness(app, 'Outside');
    await request(app)
      .get(`/api/businesses/${owner.businessId}/onboarding`)
      .set(authed(outsider))
      .expect(404);
  });
});
