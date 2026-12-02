import { type Business, type CreateBusinessRequest } from './types';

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

export function buildBusinessHeaders(accessToken: string, businessId: string): HeadersInit {
  return {
    Authorization: `Bearer ${accessToken}`,
    'X-Business-Id': businessId,
  };
}

export async function fetchBusinesses(accessToken: string): Promise<Business[]> {
  const response = await fetch('/api/businesses', {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  const body = await readJson<{ data: Business[] }>(response);

  return body.data;
}

export async function createBusiness(
  accessToken: string,
  values: CreateBusinessRequest,
): Promise<Business> {
  const response = await fetch('/api/businesses', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(values),
  });

  return readJson<Business>(response);
}

export async function deleteBusiness(
  accessToken: string,
  businessId: string,
  confirmName: string,
): Promise<void> {
  const response = await fetch(`/api/businesses/${encodeURIComponent(businessId)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ confirmName }),
  });

  if (!response.ok) {
    throw new Error(await parseApiError(response));
  }
}

export type OnboardingProgress = {
  emailVerified: boolean;
  hasData: boolean;
  hasTeam: boolean;
  canImport: boolean;
  canInvite: boolean;
};

export async function fetchOnboarding(
  accessToken: string,
  businessId: string,
): Promise<OnboardingProgress> {
  const response = await fetch(`/api/businesses/${encodeURIComponent(businessId)}/onboarding`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  return readJson<OnboardingProgress>(response);
}

export async function loadSampleData(
  accessToken: string,
  businessId: string,
): Promise<{ products: number; orders: number }> {
  const response = await fetch(`/api/businesses/${encodeURIComponent(businessId)}/sample-data`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  return readJson(response);
}

export type WorkspaceSettings = {
  name: string;
  industry: string | null;
  city: string | null;
  currency: string;
  timezone: string;
};

export async function updateWorkspaceSettings(
  accessToken: string,
  businessId: string,
  settings: Partial<WorkspaceSettings>,
): Promise<Business> {
  const response = await fetch(`/api/businesses/${encodeURIComponent(businessId)}`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(settings),
  });
  return readJson<Business>(response);
}
