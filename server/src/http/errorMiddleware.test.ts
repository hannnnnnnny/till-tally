import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import express from 'express';
import request from 'supertest';
import { createLogger } from '../observability/logger';
import { createRequestContext } from '../observability/requestContext';
import { asyncHandler } from './asyncHandler';
import { errorHandler, notFoundHandler } from './errorMiddleware';

describe('HTTP error middleware', () => {
  it('returns JSON for missing routes', async () => {
    const app = createTestApp();

    const response = await request(app).get('/missing').expect(404);

    assert.deepEqual(response.body, {
      error: {
        code: 'NOT_FOUND',
        message: 'Route not found',
      },
    });
  });

  it('returns JSON for unexpected async route errors without leaking internals', async () => {
    const previousNodeEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'test';
    const app = createTestApp((testApp) => {
      testApp.get(
        '/boom',
        asyncHandler(async () => {
          throw new Error('database password leaked in stack');
        }),
      );
    });

    let response: request.Response;

    try {
      response = await request(app).get('/boom').expect(500);
    } finally {
      if (previousNodeEnv === undefined) {
        delete process.env.NODE_ENV;
      } else {
        process.env.NODE_ENV = previousNodeEnv;
      }
    }

    assert.deepEqual(response.body, {
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Something went wrong',
      },
    });
  });
});

describe('error handler with request context', () => {
  it('returns the request id on server errors so users can quote it to support', async () => {
    const app = express();
    app.use(createRequestContext(createLogger({ level: 'silent' })));
    app.get(
      '/boom',
      asyncHandler(async () => {
        throw new Error('internal detail');
      }),
    );
    app.use(errorHandler);

    const response = await request(app).get('/boom').expect(500);

    assert.equal(response.body.error.requestId, response.headers['x-request-id']);
    assert.equal(JSON.stringify(response.body).includes('internal detail'), false);
  });
});

function createTestApp(configureRoutes?: (app: express.Express) => void): express.Express {
  const app = express();

  configureRoutes?.(app);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
