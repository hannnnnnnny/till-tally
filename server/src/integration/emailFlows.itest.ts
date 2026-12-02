import { after, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { type Express } from 'express';
import request from 'supertest';
import { prisma } from '../db/prisma';
import { getEmailSender, type MemoryEmailSender } from '../email/emailSender';
import { createTestApp, disconnect, resetDatabase } from './testHarness';

const PASSWORD = 'tidal-orchard-1937';
const outbox = getEmailSender() as MemoryEmailSender;

function linkToken(to: string, path: string): string {
  const message = [...outbox.sent].reverse().find((email) => email.to === to);
  assert.ok(message, `no email sent to ${to}`);
  const match = message.text.match(new RegExp(`${path}\\?token=([A-Za-z0-9_-]{43})`));
  assert.ok(match?.[1], `no ${path} link in "${message.subject}"`);
  return match[1];
}

function refreshCookie(response: request.Response): string {
  const cookies = ([] as string[]).concat(response.headers['set-cookie'] ?? []);
  return cookies.find((cookie) => cookie.startsWith('refreshToken='))?.split(';')[0] ?? '';
}

describe('email verification and password reset (real database)', () => {
  let app: Express;
  let clientIp = 0;
  // Each test acts from its own address so the per-IP account email rate limit is not shared.
  const api = () => ({
    get: (path: string) => request(app).get(path).set('X-Forwarded-For', `10.0.0.${clientIp}`),
    post: (path: string) => request(app).post(path).set('X-Forwarded-For', `10.0.0.${clientIp}`),
  });

  before(async () => {
    await resetDatabase();
    app = createTestApp();
  });
  beforeEach(() => {
    outbox.sent.length = 0;
    clientIp += 1;
  });
  after(disconnect);

  async function register(email: string) {
    return api()
      .post('/api/auth/register')
      .send({ name: 'Riley', email, password: PASSWORD })
      .expect(201);
  }

  it('verifies the email from the link sent at registration, once', async () => {
    const registered = await register('verify@integration.test');
    const auth = { authorization: `Bearer ${registered.body.accessToken}` };
    const token = linkToken('verify@integration.test', '/verify-email');

    assert.equal(registered.body.user.emailVerified, false);
    await api().post('/api/auth/verify-email/resend').set(auth).expect(429);
    await api().post('/api/auth/verify-email').send({ token }).expect(200);
    const me = await api().get('/api/auth/me').set(auth).expect(200);
    const reused = await api().post('/api/auth/verify-email').send({ token }).expect(400);

    assert.equal(me.body.user.emailVerified, true);
    assert.equal(reused.body.error.code, 'INVALID_TOKEN');
  });

  it('answers forgot-password identically for unknown and known emails', async () => {
    await register('forgot@integration.test');
    outbox.sent.length = 0;

    const unknown = await api()
      .post('/api/auth/password/forgot')
      .send({ email: 'nobody@integration.test' })
      .expect(202);
    const known = await api()
      .post('/api/auth/password/forgot')
      .send({ email: 'FORGOT@integration.test ' })
      .expect(202);
    await api()
      .post('/api/auth/password/forgot')
      .send({ email: 'forgot@integration.test' })
      .expect(202);

    assert.deepEqual(unknown.body, known.body);
    assert.deepEqual(
      outbox.sent.map((email) => email.to),
      ['forgot@integration.test'],
    );
  });

  it('resets the password, signs out every session and notifies the owner', async () => {
    const registered = await register('reset@integration.test');
    const oldSession = refreshCookie(registered);
    await api()
      .post('/api/auth/password/forgot')
      .send({ email: 'reset@integration.test' })
      .expect(202);
    const token = linkToken('reset@integration.test', '/reset-password');

    const weak = await api()
      .post('/api/auth/password/reset')
      .send({ token, password: 'password123' })
      .expect(400);
    await api()
      .post('/api/auth/password/reset')
      .send({ token, password: 'brand-new-pass-77' })
      .expect(200);

    assert.equal(weak.body.error.code, 'WEAK_PASSWORD');
    await api().post('/api/auth/refresh').set('Cookie', oldSession).expect(401);
    await api()
      .post('/api/auth/login')
      .send({ email: 'reset@integration.test', password: PASSWORD })
      .expect(401);
    await api()
      .post('/api/auth/login')
      .send({ email: 'reset@integration.test', password: 'brand-new-pass-77' })
      .expect(200);
    await api()
      .post('/api/auth/password/reset')
      .send({ token, password: 'another-pass-88' })
      .expect(400);
    assert.ok(outbox.sent.some((email) => /password was changed/.test(email.subject)));
  });

  it('rejects expired links and links meant for another purpose', async () => {
    await register('expired@integration.test');
    const verifyToken = linkToken('expired@integration.test', '/verify-email');

    await api()
      .post('/api/auth/password/reset')
      .send({ token: verifyToken, password: 'brand-new-pass-77' })
      .expect(400);

    await prisma.userToken.updateMany({
      where: { user: { email: 'expired@integration.test' } },
      data: { expiresAt: new Date(Date.now() - 1000) },
    });
    await api().post('/api/auth/verify-email').send({ token: verifyToken }).expect(400);
  });
});
