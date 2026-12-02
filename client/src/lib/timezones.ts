// Mirrors ANALYTICS_TIMEZONES in packages/analytics-contracts/src/catalog.ts.
export const WORKSPACE_TIMEZONES = [
  { value: 'Pacific/Auckland', label: 'New Zealand (Auckland)' },
  { value: 'Pacific/Chatham', label: 'New Zealand (Chatham Islands)' },
  { value: 'Australia/Sydney', label: 'Australia (Sydney)' },
  { value: 'Australia/Melbourne', label: 'Australia (Melbourne)' },
  { value: 'Australia/Brisbane', label: 'Australia (Brisbane)' },
  { value: 'Australia/Adelaide', label: 'Australia (Adelaide)' },
  { value: 'Australia/Perth', label: 'Australia (Perth)' },
  { value: 'Asia/Singapore', label: 'Singapore' },
  { value: 'Asia/Hong_Kong', label: 'Hong Kong' },
  { value: 'Asia/Shanghai', label: 'China (Shanghai)' },
  { value: 'Asia/Tokyo', label: 'Japan (Tokyo)' },
  { value: 'Europe/London', label: 'United Kingdom (London)' },
  { value: 'America/New_York', label: 'US Eastern (New York)' },
  { value: 'America/Chicago', label: 'US Central (Chicago)' },
  { value: 'America/Denver', label: 'US Mountain (Denver)' },
  { value: 'America/Los_Angeles', label: 'US Pacific (Los Angeles)' },
  { value: 'UTC', label: 'UTC' },
] as const;

export type WorkspaceTimezone = (typeof WORKSPACE_TIMEZONES)[number]['value'];

export const DEFAULT_TIMEZONE: WorkspaceTimezone = 'Pacific/Auckland';

export function isWorkspaceTimezone(value: unknown): value is WorkspaceTimezone {
  return WORKSPACE_TIMEZONES.some((zone) => zone.value === value);
}

export function timezoneLabel(value: string): string {
  return WORKSPACE_TIMEZONES.find((zone) => zone.value === value)?.label ?? value;
}

export const WORKSPACE_CURRENCIES = [
  { value: 'NZD', label: 'NZD - New Zealand dollar' },
  { value: 'AUD', label: 'AUD - Australian dollar' },
  { value: 'USD', label: 'USD - US dollar' },
  { value: 'GBP', label: 'GBP - British pound' },
  { value: 'EUR', label: 'EUR - Euro' },
  { value: 'CAD', label: 'CAD - Canadian dollar' },
  { value: 'SGD', label: 'SGD - Singapore dollar' },
  { value: 'HKD', label: 'HKD - Hong Kong dollar' },
  { value: 'CNY', label: 'CNY - Chinese yuan' },
  { value: 'JPY', label: 'JPY - Japanese yen' },
  { value: 'FJD', label: 'FJD - Fijian dollar' },
] as const;
