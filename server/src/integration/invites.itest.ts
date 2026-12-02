import { after, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { type Express } from 'express';
import request from 'supertest';
import { prisma } from '../db/prisma';
import { getEmailSender, type MemoryEmailSender } from '../email/emailSender';
import { createTestApp, disconnect, resetDatabase } from './testHarness';

const outbox = getEmailSender() as MemoryEmailSender;
const PASSWORD = 'harbour-quiet-garden-7';

type Account = { token: string; userId: string; email: string };

describe('workspace invitations (real database)', () => {
  let app: Express;
  let clientIp = 0;
  let businessId: string;
  let owner: Account;
  const api = () => ({
    get: (path: string) => request(app).get(path).set('X-Forwarded-For', `10.2.0.${clientIp}`),
    post: (path: string) => request(app).post(path).set('X-Forwarded-For', `10.2.0.${clientIp}`),
    del: (path: string) => request(app).delete(path).set('X-Forwarded-For', `10.2.0.${clientIp}`),
  });
  const bearer = (account: Account) => ({ authorization: `Bearer ${account.token}` });

  async function register(email: string, verified = true): Promise<Account> {
    const response = await api()
      .post('/api/auth/register')
      .send({ name: email.split('@')[0], email, password: PASSWORD })
      .expect(201);
    if (verified) {
      await prisma.user.update({ where: { email }, data: { emailVerifiedAt: new Date() } });
    }
    return { token: response.body.accessToken, userId: response.body.user.id, email };
  }

  async function addMember(email: string, role: 'ADMIN' | 'ANALYST' | 'VIEWER') {
    const account = await register(email);
    await prisma.businessMember.create({ data: { businessId, userId: account.userId, role } });
    return account;
  }

  function inviteToken(to: string): string {
    const message = [...outbox.sent].reverse().find((email) => email.to === to);
    const match = message?.text.match(/\/invite\?token=([A-Za-z0-9_-]{43})/);
    assert.ok(match?.[1], `no invite sent to ${to}`);
    return match[1];
  }

  before(async () => {
    await resetDatabase();
    app = createTestApp();
    owner = await register('owner@invites.test');
    const business = await api()
      .post('/api/businesses')
      .set(bearer(owner))
      .send({ name: 'Harbour Gifts' })
      .expect(201);
    businessId = business.body.id;
  });
  beforeEach(() => {
    outbox.sent.length = 0;
    clientIp += 1;
  });
  after(disconnect);

  const invite = (by: Account, email: string, role: string) =>
    api().post(`/api/businesses/${businessId}/invites`).set(bearer(by)).send({ email, role });

  it('requires a verified inviter with a role above the invited one', async () => {
    const unverified = await register('unverified@invites.test', false);
    await prisma.businessMember.create({
      data: { businessId, userId: unverified.userId, role: 'ADMIN' },
    });
    const analyst = await addMember('analyst@invites.test', 'ANALYST');
    const admin = await addMember('admin@invites.test', 'ADMIN');

    assert.match(
      (await invite(unverified, 'x@invites.test', 'VIEWER').expect(403)).body.error.message,
      /Verify your own email/,
    );
    await invite(analyst, 'x@invites.test', 'VIEWER').expect(403);
    await invite(admin, 'x@invites.test', 'ADMIN').expect(403);
    await invite(admin, 'x@invites.test', 'VIEWER').expect(201);
    await invite(owner, 'y@invites.test', 'OWNER').expect(403);
    await invite(owner, 'admin@invites.test', 'VIEWER').expect(409);
  });

  it('lets only the invited email accept, once, and verifies that email', async () => {
    await invite(owner, 'NewHire@Invites.test', 'ANALYST').expect(201);
    const token = inviteToken('newhire@invites.test');

    const preview = await api().post('/api/invites/preview').send({ token }).expect(200);
    assert.deepEqual(
      { business: preview.body.businessName, role: preview.body.role, status: preview.body.status },
      { business: 'Harbour Gifts', role: 'ANALYST', status: 'valid' },
    );

    const stranger = await register('stranger@invites.test');
    const mismatch = await api()
      .post('/api/invites/accept')
      .set(bearer(stranger))
      .send({ token })
      .expect(403);
    assert.equal(mismatch.body.error.code, 'INVITE_EMAIL_MISMATCH');

    const hire = await register('newhire@invites.test', false);
    await api().post('/api/invites/accept').set(bearer(hire)).send({ token }).expect(200);
    await api().post('/api/invites/accept').set(bearer(hire)).send({ token }).expect(410);

    const membership = await prisma.businessMember.findUniqueOrThrow({
      where: { businessId_userId: { businessId, userId: hire.userId } },
    });
    const user = await prisma.user.findUniqueOrThrow({ where: { id: hire.userId } });
    assert.equal(membership.role, 'ANALYST');
    assert.ok(user.emailVerifiedAt);
  });

  it('shows pending invites to managers only and supports revoking', async () => {
    const created = await invite(owner, 'pending@invites.test', 'VIEWER').expect(201);
    const token = inviteToken('pending@invites.test');
    const viewer = await addMember('viewer@invites.test', 'VIEWER');

    const asOwner = await api()
      .get(`/api/businesses/${businessId}/members`)
      .set(bearer(owner))
      .expect(200);
    const asViewer = await api()
      .get(`/api/businesses/${businessId}/members`)
      .set(bearer(viewer))
      .expect(200);
    assert.ok(
      asOwner.body.invites.some(
        (pending: { email: string }) => pending.email === 'pending@invites.test',
      ),
    );
    assert.deepEqual(asViewer.body.invites, []);
    assert.ok(
      asViewer.body.members.some(
        (member: { email: string }) => member.email === 'owner@invites.test',
      ),
    );
    assert.equal(JSON.stringify(asOwner.body).includes('tokenHash'), false);

    await api()
      .del(`/api/businesses/${businessId}/invites/${created.body.invite.id}`)
      .set(bearer(viewer))
      .expect(403);
    await api()
      .del(`/api/businesses/${businessId}/invites/${created.body.invite.id}`)
      .set(bearer(owner))
      .expect(204);
    const preview = await api().post('/api/invites/preview').send({ token }).expect(200);
    assert.equal(preview.body.status, 'revoked');
  });

  it('hides workspaces from non-members', async () => {
    const outsider = await register('outsider@invites.test');
    await api().get(`/api/businesses/${businessId}/members`).set(bearer(outsider)).expect(404);
    await invite(outsider, 'z@invites.test', 'VIEWER').expect(404);
  });
});
