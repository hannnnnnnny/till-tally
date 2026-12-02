import { type Business } from './types';

export type MemberRole = Business['role'];

export type WorkspaceMember = {
  id: string;
  name: string;
  email: string;
  role: MemberRole;
  joinedAt: string;
};

export type PendingInvite = {
  id: string;
  email: string;
  role: MemberRole;
  expiresAt: string;
  createdAt: string;
};

export type InvitePreview = {
  businessName: string;
  inviterName: string;
  email: string;
  role: MemberRole;
  roleLabel: string;
  status: 'valid' | 'expired' | 'revoked' | 'accepted';
};

type Method = 'GET' | 'POST' | 'PATCH' | 'DELETE';

async function call<T>(method: Method, path: string, accessToken: string | null, body?: unknown) {
  const response = await fetch(path, {
    method,
    credentials: 'include',
    headers: {
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (response.status === 204) return undefined as T;
  const payload = (await response.json().catch(() => ({}))) as T & {
    error?: { message?: string } | string;
  };
  if (!response.ok) {
    const error = payload.error;
    throw new Error(typeof error === 'string' ? error : (error?.message ?? 'Something went wrong'));
  }
  return payload;
}

const base = (businessId: string) => `/api/businesses/${encodeURIComponent(businessId)}`;

export function fetchMembers(token: string, businessId: string) {
  return call<{ members: WorkspaceMember[]; invites: PendingInvite[] }>(
    'GET',
    `${base(businessId)}/members`,
    token,
  );
}

export function inviteMember(token: string, businessId: string, email: string, role: MemberRole) {
  return call<{ invite: PendingInvite }>('POST', `${base(businessId)}/invites`, token, {
    email,
    role,
  });
}

export function revokeInvite(token: string, businessId: string, inviteId: string) {
  return call<void>('DELETE', `${base(businessId)}/invites/${encodeURIComponent(inviteId)}`, token);
}

export function changeMemberRole(
  token: string,
  businessId: string,
  userId: string,
  role: MemberRole,
) {
  return call<void>('PATCH', `${base(businessId)}/members/${encodeURIComponent(userId)}`, token, {
    role,
  });
}

export function removeMember(token: string, businessId: string, userId: string) {
  return call<void>('DELETE', `${base(businessId)}/members/${encodeURIComponent(userId)}`, token);
}

export function transferOwnership(
  token: string,
  businessId: string,
  userId: string,
  password: string,
) {
  return call<void>('POST', `${base(businessId)}/transfer-ownership`, token, { userId, password });
}

export function previewInvite(inviteToken: string) {
  return call<InvitePreview>('POST', '/api/invites/preview', null, { token: inviteToken });
}

export function acceptInvite(token: string, inviteToken: string) {
  return call<{ businessId: string; businessName: string }>('POST', '/api/invites/accept', token, {
    token: inviteToken,
  });
}
