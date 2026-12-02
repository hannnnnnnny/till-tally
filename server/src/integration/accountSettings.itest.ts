import { after, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { type Express } from 'express';
import request from 'supertest';
import { getEmailSender, type MemoryEmailSender } from '../email/emailSender';
import { createTestApp, disconnect, resetDatabase } from './testHarness';

const PASSWORD = 'meadow-copper-2031';
const outbox = getEmailSender() as MemoryEmailSender;

type Session = { auth: { authorization: string }; cookie: string };

function cookieFrom(response: request.Response): string {
  const cookies = ([] as string[]).concat(response.headers['set-cookie'] ?? []);
  return cookies.find((cookie) => cookie.startsWith('refreshToken='))?.split(';')[0] ?? '';
}

function linkToken(to: string, path: string): string {
  const message = [...outbox.sent].reverse().find((email) => email.to === to);
  const match = message?.text.match(new RegExp(`${path}\\?token=([A-Za-z0-9_-]{43})`));
  assert.ok(match?.[1], `no ${path} link sent to ${to}`);
  return match[1];
}

describe('account settings (real database)', () => {
  let app: Express;
  let clientIp = 0;
  const api = () => ({
    get: (path: string) => request(app).get(path).set('X-Forwarded-For', `10.1.0.${clientIp}`),
    post: (path: string) => request(app).post(path).set('X-Forwarded-For', `10.1.0.${clientIp}`),
    patch: (path: string) => request(app).patch(path).set('X-Forwarded-For', `10.1.0.${clientIp}`),
  });

  async function signUp(email: string): Promise<Session> {
    const response = await api()
      .post('/api/auth/register')
      .send({ name: 'Morgan', email, password: PASSWORD })
      .expect(201);
    return {
      auth: { authorization: `Bearer ${response.body.accessToken}` },
      cookie: cookieFrom(response),
    };
  }

  before(async () => {
    await resetDatabase();
    app = createTestApp();
  });
  beforeEach(() => {
    outbox.sent.length = 0;
    clientIp += 1;
  });
  after(disconnect);

  it('reads and renames the profile', async () => {
    const { auth } = await signUp('profile@integration.test');

    await api().patch('/api/account').set(auth).send({ name: '  ' }).expect(400);
    const renamed = await api()
      .patch('/api/account')
      .set(auth)
      .send({ name: 'Morgan Lee' })
      .expect(200);
    const profile = await api().get('/api/account').set(auth).expect(200);

    assert.equal(renamed.body.profile.name, 'Morgan Lee');
    assert.equal(profile.body.profile.email, 'profile@integration.test');
    assert.equal('passwordHash' in profile.body.profile, false);
  });

  it('changes the email only after the new address is confirmed', async () => {
    const { auth } = await signUp('old@integration.test');
    await signUp('taken@integration.test');

    const wrong = await api()
      .post('/api/account/email')
      .set(auth)
      .send({ newEmail: 'new@integration.test', currentPassword: 'not-my-password' })
      .expect(400);
    await api()
      .post('/api/account/email')
      .set(auth)
      .send({ newEmail: 'taken@integration.test', currentPassword: PASSWORD })
      .expect(409);
    await api()
      .post('/api/account/email')
      .set(auth)
      .send({ newEmail: 'New@Integration.test', currentPassword: PASSWORD })
      .expect(202);

    assert.equal(wrong.body.error.code, 'WRONG_PASSWORD');
    assert.ok(outbox.sent.some((email) => email.to === 'old@integration.test'));
    await api()
      .post('/api/auth/login')
      .send({ email: 'old@integration.test', password: PASSWORD })
      .expect(200);

    const token = linkToken('new@integration.test', '/confirm-email-change');
    await api().post('/api/account/email/confirm').send({ token }).expect(200);
    await api().post('/api/account/email/confirm').send({ token }).expect(400);
    await api()
      .post('/api/auth/login')
      .send({ email: 'old@integration.test', password: PASSWORD })
      .expect(401);
    await api()
      .post('/api/auth/login')
      .send({ email: 'new@integration.test', password: PASSWORD })
      .expect(200);
  });

  it('changes the password, keeps this device signed in and signs out the others', async () => {
    const thisDevice = await signUp('password@integration.test');
    const otherDevice = await api()
      .post('/api/auth/login')
      .send({ email: 'password@integration.test', password: PASSWORD })
      .expect(200);

    await api()
      .post('/api/account/password')
      .set(thisDevice.auth)
      .send({ currentPassword: PASSWORD, newPassword: 'password123' })
      .expect(400);
    const changed = await api()
      .post('/api/account/password')
      .set(thisDevice.auth)
      .send({ currentPassword: PASSWORD, newPassword: 'quiet-river-stone-8' })
      .expect(200);

    assert.ok(changed.body.accessToken);
    await api().post('/api/auth/refresh').set('Cookie', cookieFrom(otherDevice)).expect(401);
    await api().post('/api/auth/refresh').set('Cookie', cookieFrom(changed)).expect(200);
    assert.ok(outbox.sent.some((email) => /password was changed/.test(email.subject)));
  });

  it('signs out every device on request', async () => {
    const session = await signUp('sessions@integration.test');

    await api().post('/api/account/sessions/revoke-all').set(session.auth).expect(204);
    await api().post('/api/auth/refresh').set('Cookie', session.cookie).expect(401);
  });

  it('requires authentication', async () => {
    await api().get('/api/account').expect(401);
    await api().post('/api/account/password').send({}).expect(401);
  });
});
