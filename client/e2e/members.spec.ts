import { expect, test, type Page, type Route } from '@playwright/test';
import { expectAccessible, expectNoHorizontalOverflow, mockSignedInApi } from './support/app';

const INVITE_TOKEN = 'i'.repeat(40) + 'N_v';
const MEMBERS = [
  {
    id: 'user-1',
    name: 'Demo Owner',
    email: 'owner@example.com',
    role: 'OWNER',
    joinedAt: '2026-11-01T00:00:00Z',
  },
  {
    id: 'user-2',
    name: 'Sam Analyst',
    email: 'sam@example.com',
    role: 'ANALYST',
    joinedAt: '2026-11-02T00:00:00Z',
  },
];

type Calls = Array<{ method: string; path: string; body: unknown }>;

async function mockTeam(page: Page, role: 'OWNER' | 'VIEWER') {
  const calls: Calls = [];
  let invites: Array<{
    id: string;
    email: string;
    role: string;
    expiresAt: string;
    createdAt: string;
  }> = [];

  await mockSignedInApi(page, async (route: Route, path, method) => {
    const body = route.request().postDataJSON() as unknown;
    if (path === '/api/businesses') {
      await route.fulfill({
        json: { data: [{ id: 'business-1', name: 'Kiwi Corner Store', role }] },
      });
      return true;
    }
    if (!path.startsWith('/api/businesses/business-1/')) return false;
    calls.push({ method, path, body });
    if (path.endsWith('/members') && method === 'GET') {
      await route.fulfill({ json: { members: MEMBERS, invites: role === 'OWNER' ? invites : [] } });
    } else if (path.endsWith('/invites') && method === 'POST') {
      invites = [
        {
          id: 'inv-1',
          email: 'new@example.com',
          role: 'VIEWER',
          expiresAt: '2026-12-09T00:00:00Z',
          createdAt: '2026-12-02T00:00:00Z',
        },
      ];
      await route.fulfill({ status: 201, json: { invite: invites[0] } });
    } else if (path.includes('/invites/') && method === 'DELETE') {
      invites = [];
      await route.fulfill({ status: 204, body: '' });
    } else {
      await route.fulfill(method === 'DELETE' ? { status: 204, body: '' } : { json: {} });
    }
    return true;
  });
  return calls;
}

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
});

test('owners invite, cancel invites, change roles and remove members', async ({ page }) => {
  const calls = await mockTeam(page, 'OWNER');
  await page.goto('/workspace');

  const members = page.getByRole('list', { name: 'Members' });
  await expect(members.getByRole('paragraph').filter({ hasText: 'Sam Analyst' })).toBeVisible();
  await page.getByLabel('Email address').fill('new@example.com');
  await page.getByLabel('Role', { exact: true }).selectOption('VIEWER');
  await page.getByRole('button', { name: 'Send invite' }).click();
  await expect(page.getByText('Invitation sent to new@example.com.')).toBeVisible();
  await expect(page.getByRole('list', { name: 'Pending invitations' })).toContainText(
    'new@example.com',
  );
  await expectAccessible(page, 'members panel');
  await expectNoHorizontalOverflow(page);

  await page.getByRole('button', { name: 'Cancel invitation for new@example.com' }).click();
  await expect(page.getByRole('list', { name: 'Pending invitations' })).toHaveCount(0);

  await page.getByLabel('Role for Sam Analyst').selectOption('VIEWER');
  await page.getByRole('button', { name: 'Remove Sam Analyst' }).click();
  await page
    .getByRole('dialog', { name: 'Remove Sam Analyst?' })
    .getByRole('button', { name: 'Remove member' })
    .click();

  expect(
    calls.map((call) => `${call.method} ${call.path.replace('/api/businesses/business-1', '')}`),
  ).toEqual(
    expect.arrayContaining([
      'POST /invites',
      'DELETE /invites/inv-1',
      'PATCH /members/user-2',
      'DELETE /members/user-2',
    ]),
  );
  expect(calls.find((call) => call.method === 'PATCH')?.body).toEqual({ role: 'VIEWER' });
});

test('viewers see the team and can leave, but cannot invite', async ({ page }) => {
  const calls = await mockTeam(page, 'VIEWER');
  await page.goto('/workspace');

  await expect(page.getByRole('list', { name: 'Members' })).toContainText('Demo Owner');
  await expect(page.getByRole('form', { name: 'Invite a teammate' })).toHaveCount(0);
  await expect(page.getByRole('combobox', { name: /Role for/ })).toHaveCount(0);

  await page.getByRole('button', { name: 'Leave this workspace' }).click();
  await page
    .getByRole('dialog', { name: 'Leave Kiwi Corner Store?' })
    .getByRole('button', { name: 'Leave workspace' })
    .click();
  await expect.poll(() => calls.some((call) => call.path.endsWith('/members/me'))).toBe(true);
});

async function mockInvite(page: Page, status: string, signedInEmail: string | null) {
  const accepted: unknown[] = [];
  await page.route('**/api/**', async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/api/invites/preview') {
      await route.fulfill({
        json: {
          businessName: 'Kiwi Corner Store',
          inviterName: 'Demo Owner',
          email: 'new@example.com',
          role: 'ANALYST',
          roleLabel: 'an Analyst',
          status,
        },
      });
    } else if (path === '/api/invites/accept') {
      accepted.push(route.request().postDataJSON());
      await route.fulfill({
        json: { businessId: 'business-1', businessName: 'Kiwi Corner Store' },
      });
    } else if (path === '/api/auth/refresh') {
      await route.fulfill(
        signedInEmail ? { json: { accessToken: 't' } } : { status: 401, json: {} },
      );
    } else if (path === '/api/auth/me') {
      await route.fulfill({
        json: { user: { id: 'u9', name: 'New', email: signedInEmail, emailVerified: true } },
      });
    } else if (path === '/api/businesses') {
      await route.fulfill({
        json: { data: [{ id: 'business-1', name: 'Kiwi Corner Store', role: 'ANALYST' }] },
      });
    } else {
      await route.fulfill({ status: 404, json: { error: { message: 'Not mocked' } } });
    }
  });
  return accepted;
}

test('guides a new invitee to create an account with the invited email', async ({ page }) => {
  await mockInvite(page, 'valid', null);
  await page.goto(`/invite?token=${INVITE_TOKEN}`);

  await expect(page.getByRole('heading', { name: 'Join Kiwi Corner Store' })).toBeVisible();
  await expect(page).not.toHaveURL(/token=/);
  await expectAccessible(page, 'invite page');
  await page.getByRole('button', { name: 'Create an account to join' }).click();

  await expect(page.getByLabel('Email')).toHaveValue('new@example.com');
  await expect(page.getByLabel('Name')).toBeVisible();
});

test('lets the invited, signed-in person join and lands on the dashboard', async ({ page }) => {
  const accepted = await mockInvite(page, 'valid', 'new@example.com');
  await page.goto(`/invite?token=${INVITE_TOKEN}`);

  await page.getByRole('button', { name: 'Join Kiwi Corner Store' }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  expect(accepted).toEqual([{ token: INVITE_TOKEN }]);
});

test('warns when signed in with a different email, and explains expired invites', async ({
  page,
}) => {
  await mockInvite(page, 'valid', 'someone@else.com');
  await page.goto(`/invite?token=${INVITE_TOKEN}`);
  await expect(page.getByText(/You are signed in as someone@else\.com/)).toBeVisible();

  await page.unrouteAll({ behavior: 'ignoreErrors' });
  await mockInvite(page, 'expired', null);
  await page.goto(`/invite?token=${INVITE_TOKEN}`);
  await expect(page.getByText(/This invitation has expired/)).toBeVisible();
});
