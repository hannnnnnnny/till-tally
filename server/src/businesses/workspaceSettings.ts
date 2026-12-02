export type WorkspaceSettingsInput = {
  name?: string;
  industry?: string | null;
  city?: string | null;
  currency?: string;
  timezone?: string;
};

type Result =
  | { ok: true; value: WorkspaceSettingsInput }
  | { ok: false; field: string; message: string };

const SUPPORTED_TIMEZONES = new Set([...Intl.supportedValuesOf('timeZone'), 'UTC']);

export function isSupportedCurrency(code: string): boolean {
  if (!/^[A-Z]{3}$/.test(code)) return false;
  return Intl.supportedValuesOf('currency').includes(code);
}

export function isSupportedTimezone(zone: string): boolean {
  return SUPPORTED_TIMEZONES.has(zone);
}

function optionalText(value: unknown, max: number): string | null | undefined | false {
  if (value === undefined) return undefined;
  if (value === null) return null;
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (trimmed.length > max) return false;
  return trimmed || null;
}

type FieldError = { field: string; message: string };

function parseName(
  body: Record<string, unknown>,
  value: WorkspaceSettingsInput,
): FieldError | null {
  if (body.name === undefined) return null;
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  if (!name || name.length > 160) {
    return { field: 'name', message: 'Business name must be between 1 and 160 characters' };
  }
  value.name = name;
  return null;
}

function parseTextFields(
  body: Record<string, unknown>,
  value: WorkspaceSettingsInput,
): FieldError | null {
  for (const field of ['industry', 'city'] as const) {
    const parsed = optionalText(body[field], 80);
    if (parsed === false) {
      const label = field === 'city' ? 'City' : 'Industry';
      return { field, message: `${label} must be 80 characters or fewer` };
    }
    if (parsed !== undefined) value[field] = parsed;
  }
  return null;
}

function parseLocale(
  body: Record<string, unknown>,
  value: WorkspaceSettingsInput,
): FieldError | null {
  if (body.currency !== undefined) {
    const currency = typeof body.currency === 'string' ? body.currency.trim().toUpperCase() : '';
    if (!isSupportedCurrency(currency)) {
      return { field: 'currency', message: 'Choose a valid currency code, such as NZD or AUD' };
    }
    value.currency = currency;
  }
  if (body.timezone !== undefined) {
    if (typeof body.timezone !== 'string' || !isSupportedTimezone(body.timezone)) {
      return { field: 'timezone', message: 'Choose a valid time zone' };
    }
    value.timezone = body.timezone;
  }
  return null;
}

// Validates a partial settings update; only fields present in the body are returned.
export function parseWorkspaceSettings(body: Record<string, unknown>): Result {
  const value: WorkspaceSettingsInput = {};
  const error = parseName(body, value) ?? parseTextFields(body, value) ?? parseLocale(body, value);
  return error ? { ok: false, ...error } : { ok: true, value };
}
