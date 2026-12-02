import { after, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { type Role } from '@prisma/client';
import { type Express } from 'express';
import request from 'supertest';
import { prisma } from '../db/prisma';
import { createTestApp, disconnect, resetDatabase } from './testHarness';

const PASSWORD = 'lantern-ridge-basin-4';
type Account = { token: string; userId: string };

describe('member management (real database)', () => {
  let app: Express;
  let clientIp = 0;
  let businessId: string;
  let owner: Account;
  const api = () => ({
    patch: (path: string) => request(app).patch(path).set('X-Forwarded-For', `10.3.0.${clientIp}`),
    post: (path: string) => request(app).post(path).set('X-Forwarded-For', `10.3.0.${clientIp}`),
    del: (path: string) => request(app).delete(path).set('X-Forwarded-For', `10.3.0.${clientIp}`),
  });
  const bearer = (account: Account) => ({ authorization: `Bearer ${account.token}` });
  let counter = 0;

  async function register(): Promise<Account> {
    counter += 1;
    const response = await api()
      .post('/api/auth/register')
      .send({
        name: `Member ${counter}`,
        email: `member-${counter}@members.test`,
        password: PASSWORD,
      })
      .expect(201);
    return { token: response.body.accessToken, userId: response.body.user.id };
  }

  async function member(role: Role): Promise<Account> {
    const account = await register();
    await prisma.businessMember.create({ data: { businessId, userId: account.userId, role } });
    return account;
  }

  const roleOf = async (account: Account) =>
    (
      await prisma.businessMember.findUniqueOrThrow({
        where: { businessId_userId: { businessId, userId: account.userId } },
      })
    ).role;
  const setRole = (actor: Account, target: Account, role: string) =>
    api()
      .patch(`/api/businesses/${businessId}/members/${target.userId}`)
      .set(bearer(actor))
      .send({ role });
  const remove = (actor: Account, targetId: string) =>
    api().del(`/api/businesses/${businessId}/members/${targetId}`).set(bearer(actor));

  before(async () => {
    await resetDatabase();
    app = createTestApp();
    owner = await register();
    const business = await api()
      .post('/api/businesses')
      .set(bearer(owner))
      .send({ name: 'Tide Books' })
      .expect(201);
    businessId = business.body.id;
  });
  beforeEach(() => {
    clientIp += 1;
  });
  after(disconnect);

  it('only changes roles that are below the actor, never their own', async () => {
    const admin = await member('ADMIN');
    const otherAdmin = await member('ADMIN');
    const analyst = await member('ANALYST');
    const viewer = await member('VIEWER');

    await setRole(admin, analyst, 'VIEWER').expect(200);
    await setRole(admin, otherAdmin, 'VIEWER').expect(403);
    await setRole(admin, viewer, 'ADMIN').expect(403);
    await setRole(admin, admin, 'VIEWER').expect(400);
    await setRole(owner, viewer, 'OWNER').expect(400);
    await setRole(owner, viewer, 'ADMIN').expect(200);

    assert.equal(await roleOf(analyst), 'VIEWER');
    assert.equal(await roleOf(viewer), 'ADMIN');
  });

  it('removes lower members with their private reports, and lets members leave', async () => {
    const admin = await member('ADMIN');
    const analyst = await member('ANALYST');
    const viewer = await member('VIEWER');
    await prisma.savedReport.create({
      data: { businessId, ownerUserId: viewer.userId, name: 'Mine' },
    });

    await remove(analyst, viewer.userId).expect(403);
    await remove(admin, viewer.userId).expect(204);
    assert.equal(await prisma.savedReport.count({ where: { ownerUserId: viewer.userId } }), 0);

    await remove(analyst, 'me').expect(204);
    assert.equal(
      await prisma.businessMember.count({ where: { businessId, userId: analyst.userId } }),
      0,
    );
    const ownerLeaves = await remove(owner, 'me').expect(400);
    assert.equal(ownerLeaves.body.error.code, 'OWNER_CANNOT_LEAVE');
  });

  it('transfers ownership after password confirmation', async () => {
    const successor = await member('ADMIN');
    const transfer = (password: string) =>
      api()
        .post(`/api/businesses/${businessId}/transfer-ownership`)
        .set(bearer(owner))
        .send({ userId: successor.userId, password });

    await transfer('wrong-password').expect(400);
    await api()
      .post(`/api/businesses/${businessId}/transfer-ownership`)
      .set(bearer(successor))
      .send({ userId: successor.userId, password: PASSWORD })
      .expect(403);
    await transfer(PASSWORD).expect(200);

    const business = await prisma.business.findUniqueOrThrow({ where: { id: businessId } });
    assert.equal(business.ownerId, successor.userId);
    assert.equal(await roleOf(successor), 'OWNER');
    assert.equal(await roleOf(owner), 'ADMIN');
    await api()
      .del(`/api/businesses/${businessId}`)
      .set(bearer(owner))
      .send({ confirmName: 'Tide Books' })
      .expect(403);
  });
});
