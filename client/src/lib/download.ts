const SAFE_FILENAME = /^[A-Za-z0-9._-]{1,120}$/;

// Only plain file names from our own API are honoured; anything odd falls back.
export function filenameFromDisposition(header: string | null, fallback: string): string {
  const match = header?.match(/filename="?([^";]+)"?/i);
  const name = match?.[1]?.trim();
  return name && SAFE_FILENAME.test(name) ? name : fallback;
}

async function readError(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as { error?: { message?: string } | string };
    return typeof body.error === 'string' ? body.error : (body.error?.message ?? 'Download failed');
  } catch {
    return 'Download failed';
  }
}

export async function downloadWithAuth(
  path: string,
  accessToken: string,
  fallbackName: string,
  headers: Record<string, string> = {},
): Promise<void> {
  const response = await fetch(path, {
    headers: { Authorization: `Bearer ${accessToken}`, ...headers },
    credentials: 'include',
  });
  if (!response.ok) throw new Error(await readError(response));

  const url = URL.createObjectURL(await response.blob());
  const link = document.createElement('a');
  link.href = url;
  link.download = filenameFromDisposition(
    response.headers.get('content-disposition'),
    fallbackName,
  );
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1_000);
}
