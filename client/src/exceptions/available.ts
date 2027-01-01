import { LocalizedError, t } from '../i18n';
import { catalog } from './weekly';
import type { WeeklyPreview } from './weeklyCsv';

export function availableFile(csv: WeeklyPreview) {
  const { headers, dataRows, sourceLines } = csv;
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
