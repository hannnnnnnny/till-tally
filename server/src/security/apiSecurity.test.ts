import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import express from 'express';
import request from 'supertest';
import { apiSecurityHeaders, createTrustedOriginGuard, parseAllowedOrigins } from './apiSecurity';

function createApp(allowedOrigins: string[] = ['https://app.tilltally.example']) {
  const app = express();
  app.use(apiSecurityHeaders);
  app.use(createTrustedOriginGuard(allowedOrigins));
  app.get('/api/thing', (_req, res) => res.json({ ok: true }));
  app.post('/api/auth/refresh', (_req, res) => res.json({ ok: true }));
  return app;
}

describe('apiSecurityHeaders', () => {
  it('sends hardened headers and forbids caching API responses', async () => {
    const response = await request(createApp()).get('/api/thing').expect(200);

    assert.equal(response.headers['cache-control'], 'no-store');
    assert.equal(response.headers['x-content-type-options'], 'nosniff');
    assert.equal(response.headers['x-frame-options'], 'DENY');
    assert.match(response.headers['content-security-policy'] ?? '', /default-src 'none'/);
    assert.match(response.headers['strict-transport-security'] ?? '', /max-age=/);
    assert.equal(response.headers['x-powered-by'], undefined);
  });
});

describe('createTrustedOriginGuard', () => {
  it('rejects state-changing requests from another site', async () => {
    const response = await request(createApp())
      .post('/api/auth/refresh')
      .set('origin', 'https://evil.example')
      .expect(403);

    assert.equal(response.body.error.code, 'UNTRUSTED_ORIGIN');
  });

  it('accepts configured and same-origin requests', async () => {
    const app = createApp();
    await request(app)
      .post('/api/auth/refresh')
      .set('origin', 'https://app.tilltally.example')
      .expect(200);
    await request(app)
      .post('/api/auth/refresh')
      .set('host', 'api.internal:4000')
      .set('origin', 'http://api.internal:4000')
      .expect(200);
  });

  it('allows requests without an Origin header and safe methods from anywhere', async () => {
    const app = createApp();
    await request(app).post('/api/auth/refresh').expect(200);
    await request(app).get('/api/thing').set('origin', 'https://evil.example').expect(200);
  });

  it('treats the literal "null" origin from sandboxed frames as untrusted', async () => {
    await request(createApp()).post('/api/auth/refresh').set('origin', 'null').expect(403);
  });
});

describe('parseAllowedOrigins', () => {
  it('parses a comma-separated list and normalises each origin', () => {
    assert.deepEqual(parseAllowedOrigins(' https://a.example/ , http://localhost:5173 ,, '), [
      'https://a.example',
      'http://localhost:5173',
    ]);
  });

  it('rejects malformed origins', () => {
    assert.throws(() => parseAllowedOrigins('not a url'), /CLIENT_ORIGIN/);
  });
});
