import { t, LocalizedError } from '../i18n';
import { createCsvPreview } from '../imports/preview';
import { checkPreview } from './importLimits';
import { catalog } from './weekly';

const columns = ['SKU', 'Location', 'On hand (current)', 'Available (not editable)'] as const;
function uniqueColumn(headers: string[], name: string) {
  const index = headers.indexOf(name);
  return index === headers.lastIndexOf(name) ? index : -1;
}
export function hasSnapshotHeaders(headers: string[]) {
  return columns.every((name) => uniqueColumn(headers, name) >= 0);
}
export async function readSnapshot(file: File) {
  const csv = await createCsvPreview(file, { strictWidth: true });
  checkPreview(csv);
  const [sku, location, onHand, available] = columns.map((name) => {
    const index = uniqueColumn(csv.headers, name);
    if (index < 0)
      throw new LocalizedError(
        () => t('Expected exactly one ') + name + t(' column in the All states CSV.'),
      );
    return index;
  });
  const locations = new Map<string, string>();
  const rows = csv.dataRows.map((cells, i) => {
    const place = cells[location];
    if (!place) throw new LocalizedError(() => t('Missing location on row ') + (i + 2) + '.');
    const key = place.toLowerCase();
    if (locations.has(key) && locations.get(key) !== place)
      throw new LocalizedError(() => t('Ambiguous location spelling on row ') + (i + 2) + '.');
    locations.set(key, place);
    return {
      line: i + 2,
      sku: cells[sku],
      location: place,
      onHand: cells[onHand],
      available: cells[available],
    };
  });
  return { locations: [...locations.values()], rows };
}
export type SnapshotFile = Awaited<ReturnType<typeof readSnapshot>>;
export function selectSnapshot(file: SnapshotFile, location: string, date: string) {
  if (!file.locations.includes(location)) throw new LocalizedError(() => t('Choose one location.'));
  const day = new Date(date + 'T00:00:00Z');
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    Number.isNaN(day.valueOf()) ||
    day.toISOString().slice(0, 10) !== date
  )
    throw new LocalizedError(() => t('Choose a valid stock-count date.'));
  const seen = new Set<string>();
  function units(raw: string, label: string, line: number) {
    if (!/^-?\d+$/.test(raw) || !Number.isSafeInteger(Number(raw)))
      throw new LocalizedError(
        () => t('Row ') + line + t(' needs a whole-number ') + t(label) + t(' count.'),
      );
    return Number(raw);
  }
  return file.rows
    .filter((r) => r.location === location)
    .map((r) => {
      if (!r.sku) throw new LocalizedError(() => t('Missing SKU on row ') + r.line + '.');
      if (!catalog.includes(r.sku))
        throw new LocalizedError(() => t('Row ') + r.line + t(' has no matching demo SKU.'));
      if (seen.has(r.sku))
        throw new LocalizedError(() => t('Duplicate SKU at this location on row ') + r.line + '.');
      seen.add(r.sku);
      return {
        sku: r.sku,
        onHand: units(r.onHand, t('on-hand'), r.line),
        available: units(r.available, t('available'), r.line),
      };
    });
}
