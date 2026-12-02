export type AccountProfile = {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  pendingEmail: string | null;
  createdAt: string;
};

type ErrorBody = { error?: string | { message?: string } };

async function requestJson<T>(
  method: 'GET' | 'POST' | 'PATCH',
  path: string,
  accessToken: string | null,
  body?: unknown,
): Promise<T> {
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
  const payload = (await response.json().catch(() => ({}))) as T & ErrorBody;
  if (!response.ok) {
    const error = payload.error;
    throw new Error(typeof error === 'string' ? error : (error?.message ?? 'Something went wrong'));
  }
  return payload;
}

export async function fetchProfile(accessToken: string): Promise<AccountProfile> {
  return (await requestJson<{ profile: AccountProfile }>('GET', '/api/account', accessToken))
    .profile;
}

export async function updateProfileName(
  accessToken: string,
  name: string,
): Promise<AccountProfile> {
  return (
    await requestJson<{ profile: AccountProfile }>('PATCH', '/api/account', accessToken, { name })
  ).profile;
}

export function requestEmailChange(
  accessToken: string,
  newEmail: string,
  currentPassword: string,
): Promise<{ pendingEmail: string }> {
  return requestJson('POST', '/api/account/email', accessToken, { newEmail, currentPassword });
}

export function confirmEmailChange(token: string): Promise<{ email: string }> {
  return requestJson('POST', '/api/account/email/confirm', null, { token });
}

export function changePassword(
  accessToken: string,
  currentPassword: string,
  newPassword: string,
): Promise<{ accessToken: string; expiresIn: number }> {
  return requestJson('POST', '/api/account/password', accessToken, {
    currentPassword,
    newPassword,
  });
}

export function revokeAllSessions(accessToken: string): Promise<void> {
  return requestJson('POST', '/api/account/sessions/revoke-all', accessToken, {});
}

export function deleteAccount(accessToken: string, password: string): Promise<void> {
  return requestJson('POST', '/api/account/delete', accessToken, { password, confirm: 'DELETE' });
}
