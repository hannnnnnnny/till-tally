import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  APP_NAV_ITEMS,
  DEFAULT_APP_PATH,
  MOBILE_MORE_NAV_ITEMS,
  MOBILE_PRIMARY_NAV_ITEMS,
  getRouteTitle,
} from './routes';

describe('app navigation routes', () => {
  it('defines the primary shell navigation order', () => {
    assert.deepEqual(
      APP_NAV_ITEMS.map((item) => ({
        path: item.path,
        label: item.label,
      })),
      [
        { path: '/dashboard', label: 'Dashboard' },
        { path: '/analytics', label: 'Ask TillTally' },
        { path: '/channels', label: 'Channels' },
        { path: '/imports', label: 'Imports' },
        { path: '/products', label: 'Products' },
        { path: '/inventory', label: 'Inventory' },
        { path: '/reports/weekly', label: 'Reports' },
        { path: '/workspace', label: 'Workspace' },
        { path: '/settings', label: 'Account' },
      ],
    );
  });

  it('uses dashboard as the default authenticated route', () => {
    assert.equal(DEFAULT_APP_PATH, '/dashboard');
  });

  it('keeps the mobile tab bar focused on four core workflows', () => {
    assert.deepEqual(
      MOBILE_PRIMARY_NAV_ITEMS.map((item) => item.id),
      ['dashboard', 'analytics', 'products', 'inventory'],
    );
  });

  it('moves secondary mobile destinations into the More menu', () => {
    assert.deepEqual(
      MOBILE_MORE_NAV_ITEMS.map((item) => item.id),
      ['imports', 'channels', 'reports', 'workspace', 'account'],
    );
  });

  it('resolves page titles from route paths', () => {
    assert.equal(getRouteTitle('/dashboard'), 'Dashboard');
    assert.equal(getRouteTitle('/analytics'), 'Ask TillTally');
    assert.equal(getRouteTitle('/channels'), 'Channels');
    assert.equal(getRouteTitle('/imports'), 'Imports');
    assert.equal(getRouteTitle('/reports/weekly'), 'Reports');
    assert.equal(getRouteTitle('/unknown'), 'Dashboard');
  });
});
