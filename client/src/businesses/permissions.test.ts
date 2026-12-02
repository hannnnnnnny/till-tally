import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { can } from './permissions';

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
});
