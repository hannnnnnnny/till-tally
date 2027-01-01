import { LocalizedError, t } from '../i18n';
import { catalog } from './weekly';
import type { WeeklyPreview } from './weeklyCsv';

function availableColumns(headers: string[]) {
  const keys = headers.map((x) => x.replace(/\s+/g, ' ').toLowerCase());
  if (new Set(keys).size !== keys.length)
    throw new LocalizedError(() => t('Duplicate column names. Choose a CSV with unique headers.'));
  const sku = headers.indexOf('SKU');
  // Only explicit synthetic headings qualify. Never infer sites from numeric fields.
  const locations = headers.filter((h) => /^Demo [A-Za-z0-9][A-Za-z0-9 -]*$/.test(h));
  if (
    sku < 0 ||
    !locations.length ||
    keys.includes('location') ||
    keys.some((k) => k.startsWith('on hand ('))
  )
    throw new LocalizedError(() =>
      t('Use the Available sample with SKU and Demo location headers.'),
    );
  return { sku, locations };
}
export function hasAvailableColumns(headers: string[]) {
  try {
    availableColumns(headers);
    return true;
  } catch (error) {
    if (error instanceof LocalizedError) return false;
    throw error;
  }
}
export function availableFile(csv: WeeklyPreview) {
  const { headers, dataRows, sourceLines } = csv;
  const { sku, locations } = availableColumns(headers);
  const seen = new Set<string>();
  const rows = dataRows.map((cells, index) => {
    const code = cells[sku],
      line = sourceLines[index];
    if (!catalog.includes(code))
      throw new LocalizedError(() => t('Row ') + line + t(' has no matching demo SKU.'));
    if (seen.has(code))
      throw new LocalizedError(() => t('Duplicate SKU at this location on row ') + line + '.');
    seen.add(code);
    return { sku: code, line, cells };
  });
  return { headers, rows, locations };
}
export type AvailableFile = ReturnType<typeof availableFile>;
function availableCell(raw: string) {
  if (!raw) return { kind: 'missing', value: null } as const;
  if (raw.toLowerCase() === 'not stocked') return { kind: 'unassigned', value: null } as const;
  if (!/^-?\d+$/.test(raw) || !Number.isSafeInteger(Number(raw)))
    return { kind: 'invalid', value: null } as const;
  const value = Number(raw);
  return { kind: value < 0 ? 'negative' : value === 0 ? 'zero' : 'positive', value } as const;
}
export function checkAvailable(file: AvailableFile, selected: string[], date: string) {
  if (
    !selected.length ||
    new Set(selected).size !== selected.length ||
    selected.some((h) => !file.locations.includes(h))
  )
    throw new LocalizedError(() => t('Select at least one listed location.'));
  const day = new Date(date + 'T00:00:00Z');
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    !Number.isFinite(day.valueOf()) ||
    day.toISOString().slice(0, 10) !== date
  )
    throw new LocalizedError(() => t('Choose a valid stock-count date.'));
  return file.rows.map(({ sku, line, cells }) => {
    const sites = selected.map((site) => ({
      site,
      ...availableCell(cells[file.headers.indexOf(site)]),
    }));
    const total = sites.some((s) => s.value === null)
      ? null
      : sites.reduce((sum, s) => sum + BigInt(s.value!), 0n);
    return { sku, line, sites, total };
  });
}
