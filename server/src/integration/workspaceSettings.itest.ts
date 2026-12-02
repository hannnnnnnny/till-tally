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

describe('workspace settings (real database)', () => {
  let app: Express;

  before(async () => {
    await resetDatabase();
    app = createTestApp();
  });
  after(disconnect);

  it('creates a workspace in a chosen currency and lets the owner change settings', async () => {
    const owner = await createUserWithBusiness(app, 'Settings');
    const created = await request(app)
      .post('/api/businesses')
      .set('authorization', `Bearer ${owner.token}`)
      .send({ name: 'Sydney Pop-up', currency: 'aud', timezone: 'Australia/Sydney' })
      .expect(201);
    assert.equal(created.body.currency, 'AUD');

    const list = await request(app)
      .get('/api/businesses')
      .set('authorization', `Bearer ${owner.token}`)
      .expect(200);
    const defaults = list.body.data.find((b: { id: string }) => b.id === owner.businessId);
    assert.deepEqual([defaults.currency, defaults.timezone], ['NZD', 'Pacific/Auckland']);

    const updated = await request(app)
      .patch(`/api/businesses/${owner.businessId}`)
      .set('authorization', `Bearer ${owner.token}`)
      .send({ name: 'Renamed Shop', currency: 'GBP', timezone: 'Europe/London', city: '' })
      .expect(200);
    assert.deepEqual(
      [updated.body.name, updated.body.currency, updated.body.timezone, updated.body.city],
      ['Renamed Shop', 'GBP', 'Europe/London', null],
    );

    const invalid = await request(app)
      .patch(`/api/businesses/${owner.businessId}`)
      .set('authorization', `Bearer ${owner.token}`)
      .send({ currency: 'DOLLARS' })
      .expect(400);
    assert.equal(invalid.body.error.details[0].field, 'currency');
  });

  it('refuses viewers and hides the workspace from non-members', async () => {
    const owner = await createUserWithBusiness(app, 'Guarded');
    const viewer = await createUserWithBusiness(app, 'Peek');
    const viewerId = (await request(app).get('/api/auth/me').set(authed(viewer))).body.user.id;
    await prisma.businessMember.create({
      data: { businessId: owner.businessId, userId: viewerId, role: 'VIEWER' },
    });
    const outsider = await createUserWithBusiness(app, 'Stranger');

    await request(app)
      .patch(`/api/businesses/${owner.businessId}`)
      .set('authorization', `Bearer ${viewer.token}`)
      .send({ currency: 'USD' })
      .expect(403);
    await request(app)
      .patch(`/api/businesses/${owner.businessId}`)
      .set('authorization', `Bearer ${outsider.token}`)
      .send({ currency: 'USD' })
      .expect(404);
  });
});
