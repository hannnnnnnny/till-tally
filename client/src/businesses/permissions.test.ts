import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { assignableRoles, can, outranks } from './permissions';

describe('client permission matrix', () => {
  it('matches the server matrix', () => {
    assert.equal(can('VIEWER', 'analytics.save'), false);
    assert.equal(can('ANALYST', 'analytics.save'), true);
    assert.equal(can('ANALYST', 'data.import'), false);
    assert.equal(can('ADMIN', 'data.import'), true);
    assert.equal(can('ADMIN', 'workspace.delete'), false);
    assert.equal(can('OWNER', 'workspace.transfer'), true);
    assert.equal(can(undefined, 'analytics.save'), false);
  });

  it('only offers roles below the actor', () => {
    assert.deepEqual(assignableRoles('OWNER'), ['ADMIN', 'ANALYST', 'VIEWER']);
    assert.deepEqual(assignableRoles('ADMIN'), ['ANALYST', 'VIEWER']);
    assert.deepEqual(assignableRoles('ANALYST'), ['VIEWER']);
    assert.equal(outranks('ADMIN', 'ADMIN'), false);
  });
});
