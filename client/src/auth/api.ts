import {
  type AuthFormValues,
  type AuthMode,
  type AuthResponse,
  type AuthUser,
  type RefreshResponse,
} from './types';

type ApiErrorBody = {
  error?: string | { message?: string };
};

async function parseApiError(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as ApiErrorBody;

    if (typeof body.error === 'string') {
      return body.error;
    }

    return body.error?.message ?? 'Something went wrong';
  } catch {
    return 'Something went wrong';
  }
}

async function readJson<T>(response: Response): Promise<T> {
  if (!response.ok) {
    throw new Error(await parseApiError(response));
  }

  return (await response.json()) as T;
}

export async function submitAuthForm(
  mode: AuthMode,
  values: AuthFormValues,
): Promise<AuthResponse> {
  const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';

  const body =
    mode === 'login'
      ? {
          email: values.email,
          password: values.password,
        }
      : {
          name: values.name ?? '',
          email: values.email,
          password: values.password,
        };

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(body),
  });

  return readJson<AuthResponse>(response);
}

const REFRESH_RACE_RETRY_MS = 500;

function postRefresh(): Promise<Response> {
  return fetch('/api/auth/refresh', { method: 'POST', credentials: 'include' });
}

// 409 means another tab refreshed at the same moment; its new cookie is already stored, so a
// short retry succeeds.
export async function refreshAccessToken(): Promise<RefreshResponse> {
  let response = await postRefresh();

  if (response.status === 409) {
    await new Promise((resolve) => setTimeout(resolve, REFRESH_RACE_RETRY_MS));
    response = await postRefresh();
  }

  return readJson<RefreshResponse>(response);
}

export async function fetchCurrentUser(accessToken: string): Promise<AuthUser> {
  const response = await fetch('/api/auth/me', {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  const body = await readJson<{ user: AuthUser }>(response);

  return body.user;
}

export async function logoutRequest(): Promise<void> {
  await fetch('/api/auth/logout', {
    method: 'POST',
    credentials: 'include',
  });
}

async function postJson<T>(path: string, body: unknown, accessToken?: string): Promise<T> {
  const response = await fetch(path, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    },
    credentials: 'include',
    body: JSON.stringify(body),
  });

  return readJson<T>(response);
}

export function verifyEmail(token: string): Promise<{ verified: boolean }> {
  return postJson('/api/auth/verify-email', { token });
}

export function resendVerificationEmail(accessToken: string): Promise<unknown> {
  return postJson('/api/auth/verify-email/resend', {}, accessToken);
}

export function requestPasswordReset(email: string): Promise<{ message: string }> {
  return postJson('/api/auth/password/forgot', { email });
}

export function resetPassword(token: string, password: string): Promise<{ reset: boolean }> {
  return postJson('/api/auth/password/reset', { token, password });
}
