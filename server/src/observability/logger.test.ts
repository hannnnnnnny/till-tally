import assert from 'node:assert/strict';
import { Writable } from 'node:stream';
import { describe, it } from 'node:test';
import express from 'express';
import request from 'supertest';
import { createLogger } from './logger';
import { createRequestContext, isAcceptableRequestId } from './requestContext';

function captureLogs() {
  const lines: Array<Record<string, unknown>> = [];
  const stream = new Writable({
    write(chunk: Buffer, _encoding, callback) {
      for (const line of chunk.toString().split('\n').filter(Boolean)) {
        lines.push(JSON.parse(line) as Record<string, unknown>);
      }
      callback();
    },
  });

  return { lines, logger: createLogger({ level: 'info', destination: stream }) };
}

describe('createLogger', () => {
  it('redacts credentials, cookies and secrets wherever they appear', () => {
    const { lines, logger } = captureLogs();

    logger.info(
      {
        req: { headers: { authorization: 'Bearer abc', cookie: 'tt_refresh=xyz' } },
        res: { headers: { 'set-cookie': 'tt_refresh=xyz' } },
        body: { email: 'a@b.test', password: 'hunter22', token: 't', newPassword: 'n' },
        shopify: { accessToken: 'shpat_secret', apiSecret: 's' },
      },
      'request',
    );

    const serialized = JSON.stringify(lines[0]);
    for (const secret of ['Bearer abc', 'xyz', 'hunter22', 'shpat_secret', '"t"', '"n"', '"s"']) {
      assert.equal(serialized.includes(secret), false, `leaked ${secret}`);
    }
    assert.match(serialized, /a@b\.test/);
  });
});

describe('request context', () => {
  function createApp() {
    const { lines, logger } = captureLogs();
    const app = express();
    app.use(createRequestContext(logger));
    app.get('/ok', (req, res) => res.json({ id: req.id }));
    return { app, lines };
  }

  it('assigns a request id, echoes it in the response header and logs the request', async () => {
    const { app, lines } = createApp();
    const response = await request(app).get('/ok').expect(200);

    assert.match(response.headers['x-request-id'] ?? '', /^[0-9a-f-]{36}$/);
    assert.equal(response.body.id, response.headers['x-request-id']);
    await new Promise((resolve) => setImmediate(resolve));
    const requestIds = lines.map((line) => (line.req as { id?: string } | undefined)?.id);
    assert.ok(requestIds.includes(response.headers['x-request-id']));
  });

  it('keeps a well-formed upstream request id but replaces unsafe ones', async () => {
    const { app } = createApp();
    const kept = await request(app).get('/ok').set('x-request-id', 'edge-abc_123').expect(200);
    const replaced = await request(app)
      .get('/ok')
      .set('x-request-id', '<script>alert(1)</script>')
      .expect(200);

    assert.equal(kept.headers['x-request-id'], 'edge-abc_123');
    assert.match(replaced.headers['x-request-id'] ?? '', /^[0-9a-f-]{36}$/);
  });

  it('only accepts short alphanumeric request ids', () => {
    assert.equal(isAcceptableRequestId('abc-123_DEF'), true);
    assert.equal(isAcceptableRequestId('x'.repeat(65)), false);
    assert.equal(isAcceptableRequestId('<script>'), false);
    assert.equal(isAcceptableRequestId(undefined), false);
  });
});
