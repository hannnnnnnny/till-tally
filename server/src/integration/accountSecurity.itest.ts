import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { type Express } from 'express';
import request from 'supertest';
import { prisma } from '../db/prisma';
import { createTestApp, disconnect, resetDatabase } from './testHarness';

const PASSWORD = 'harbour-lantern-58';

function refreshCookie(response: request.Response): string {
  const cookies = ([] as string[]).concat(response.headers['set-cookie'] ?? []);
  const cookie = cookies.find((value) => value.startsWith('refreshToken='));
  assert.ok(cookie, 'expected a refresh cookie');
  return cookie.split(';')[0] ?? '';
}

async function register(app: Express, email: string): Promise<request.Response> {
  return request(app)
    .post('/api/auth/register')
    .send({ name: 'Security Tester', email, password: PASSWORD })
    .expect(201);
}

describe('account security (real database)', () => {
  let app: Express;

  before(async () => {
    await resetDatabase();
    app = createTestApp();
  });

  after(disconnect);

  it('rejects weak passwords at registration with a helpful message', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Weak', email: 'weak@integration.test', password: 'password123' })
      .expect(400);

    assert.equal(response.body.error.code, 'WEAK_PASSWORD');
    assert.match(response.body.error.message, /too common/);
  });

  it('locks an account after five failed sign-ins, even for the right password', async () => {
    await register(app, 'locked@integration.test');
    const attempt = (password: string) =>
      request(app).post('/api/auth/login').send({ email: 'locked@integration.test', password });

    for (let index = 0; index < 4; index += 1) {
      assert.equal((await attempt('wrong-password-0')).status, 401);
    }
    const fifth = await attempt('wrong-password-0');
    const correctWhileLocked = await attempt(PASSWORD);

    assert.equal(fifth.status, 429);
    assert.equal(fifth.body.error.code, 'ACCOUNT_LOCKED');
    assert.match(fifth.body.error.message, /15 minutes/);
    assert.equal(correctWhileLocked.status, 429);

    const actions = await prisma.auditEvent.findMany({
      where: { user: { email: 'locked@integration.test' } },
      select: { action: true },
    });
    const counts = actions.reduce<Record<string, number>>((total, { action }) => {
      total[action] = (total[action] ?? 0) + 1;
      return total;
    }, {});
    assert.deepEqual(counts, {
      'auth.register': 1,
      'auth.login.failure': 4,
      'auth.login.locked': 1,
    });
  });

  it('answers unknown emails exactly like wrong passwords', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@integration.test', password: PASSWORD })
      .expect(401);

    assert.equal(response.body.error.code, 'INVALID_CREDENTIALS');
  });

  it('treats an immediate replay as a multi-tab race, not theft', async () => {
    const registered = await register(app, 'race@integration.test');
    const original = refreshCookie(registered);
    const rotated = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', original)
      .expect(200);

    const race = await request(app).post('/api/auth/refresh').set('Cookie', original).expect(409);
    assert.equal(race.body.error.code, 'REFRESH_RACE');
    await request(app).post('/api/auth/refresh').set('Cookie', refreshCookie(rotated)).expect(200);
  });

  it('ends every session when a rotated refresh token is replayed later', async () => {
    const registered = await register(app, 'replay@integration.test');
    const original = refreshCookie(registered);
    const rotated = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', original)
      .expect(200);
    const current = refreshCookie(rotated);
    // Move the rotation outside the multi-tab grace window.
    await prisma.refreshToken.updateMany({
      where: { user: { email: 'replay@integration.test' }, replacedByTokenHash: { not: null } },
      data: { revokedAt: new Date(Date.now() - 2 * 60 * 1000) },
    });

    const replay = await request(app).post('/api/auth/refresh').set('Cookie', original).expect(401);
    await request(app).post('/api/auth/refresh').set('Cookie', current).expect(401);

    assert.match(replay.body.error.message, /sign in again/);
    const reuseEvents = await prisma.auditEvent.count({
      where: { action: 'auth.refresh.reuse_detected', user: { email: 'replay@integration.test' } },
    });
    assert.equal(reuseEvents, 1);
  });

  it('refuses cross-site refresh requests and sends hardened headers', async () => {
    const registered = await register(app, 'csrf@integration.test');
    const response = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', refreshCookie(registered))
      .set('Origin', 'https://evil.example')
      .expect(403);

    assert.equal(response.body.error.code, 'UNTRUSTED_ORIGIN');
    assert.equal(response.headers['cache-control'], 'no-store');
    assert.equal(response.headers['x-frame-options'], 'DENY');
    assert.match(String(registered.headers['set-cookie']), /SameSite=Strict/);
  });
});
