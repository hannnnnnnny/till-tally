import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { Role } from '@prisma/client';
import express, { type RequestHandler } from 'express';
import request from 'supertest';
import { can, outranks, requirePermission, type Permission } from './permissions';

describe('role permission matrix', () => {
  const expectations: Array<[Permission, Role[]]> = [
    ['analytics.save', [Role.ANALYST, Role.ADMIN, Role.OWNER]],
    ['reports.generate', [Role.ANALYST, Role.ADMIN, Role.OWNER]],
    ['data.import', [Role.ADMIN, Role.OWNER]],
    ['workspace.export', [Role.ADMIN, Role.OWNER]],
    ['members.manage', [Role.ADMIN, Role.OWNER]],
    ['workspace.delete', [Role.OWNER]],
    ['workspace.transfer', [Role.OWNER]],
  ];

  for (const [permission, allowed] of expectations) {
    it(`grants ${permission} to ${allowed.join(', ')} only`, () => {
      for (const role of Object.values(Role)) {
        assert.equal(can(role, permission), allowed.includes(role), `${role} ${permission}`);
      }
    });
  }

  it('denies everything without a role', () => {
    assert.equal(can(undefined, 'analytics.save'), false);
  });

  it('orders roles from viewer to owner', () => {
    assert.equal(outranks(Role.ADMIN, Role.ANALYST), true);
    assert.equal(outranks(Role.ADMIN, Role.ADMIN), false);
    assert.equal(outranks(Role.ADMIN, Role.OWNER), false);
  });
});

describe('requirePermission', () => {
  function appFor(role: Role, writesOnly = false) {
    const app = express();
    const asRole: RequestHandler = (req, _res, next) => {
      req.businessRole = role;
      next();
    };
    app.use(asRole, requirePermission('data.import', { writesOnly }));
    app.all('/thing', (_req, res) => res.json({ ok: true }));
    return app;
  }

  it('returns a friendly 403 for roles without the permission', async () => {
    const response = await request(appFor(Role.ANALYST)).post('/thing').expect(403);
    assert.equal(response.body.error.code, 'FORBIDDEN');
    assert.match(response.body.error.message, /Ask an admin or the owner/);
  });

  it('lets permitted roles through', async () => {
    await request(appFor(Role.ADMIN)).post('/thing').expect(200);
  });

  it('can guard only writes', async () => {
    await request(appFor(Role.VIEWER, true)).get('/thing').expect(200);
    await request(appFor(Role.VIEWER, true)).delete('/thing').expect(403);
  });
});
