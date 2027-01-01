import { t, message, LocalizedError } from '../i18n';
import { parseGuestCsv, type WeeklyPreview } from './weeklyCsv';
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
  return snapshotFromCsv(await readInventoryCsv(file));
}
export async function readInventoryCsv(file: File) {
  return parseGuestCsv(await readInventoryText(file), 'inventory');
}
export async function readInventoryText(file: File) {
  const bytes = await file.arrayBuffer();
  let text: string;
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    throw new LocalizedError(() => t('Invalid text encoding. Export the inventory CSV as UTF-8.'));
  }
  return text;
}
export function snapshotFromCsv(csv: WeeklyPreview) {
  function column(name: string) {
    const index = uniqueColumn(csv.headers, name);
    if (index < 0)
      throw new LocalizedError(
        () => t('Expected exactly one ') + name + t(' column in the All states CSV.'),
      );
    return index;
  }
  const [sku, location, onHand, available] = columns.map(column);
  function optional(name: string) {
    return csv.headers.includes(name) ? column(name) : -1;
  }
  const target = optional('On hand (new)');
  const incoming = optional('Incoming (not editable)');
  const committed = optional('Committed (not editable)');
  const unavailable = optional('Unavailable (not editable)');
  const locations = new Map<string, string>();
  const rows = csv.dataRows.map((cells, i) => {
    const place = cells[location];
    if (!place)
      throw new LocalizedError(() => t('Missing location on row ') + csv.sourceLines[i] + '.');
    const key = place.normalize('NFC').replace(/\s+/g, ' ').toLowerCase();
    if (locations.has(key) && locations.get(key) !== place)
      throw new LocalizedError(
        () => t('Ambiguous location spelling on row ') + csv.sourceLines[i] + '.',
      );
    locations.set(key, place);
    return {
      line: csv.sourceLines[i],
      sku: cells[sku],
      location: place,
      target: cells[target],
      onHand: cells[onHand],
      available: cells[available],
      incoming: cells[incoming],
      committed: cells[committed],
      unavailable: cells[unavailable],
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
  function optionalUnits(raw: string | undefined, column: string, line: number) {
    if (!raw) return null;
    if (!/^\d+$/.test(raw) || !Number.isSafeInteger(Number(raw)))
      throw new LocalizedError(() =>
        message(
          'Check {column} on CSV line {line}. Use a nonnegative whole number or leave blank.',
          { column, line },
        ),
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
        incoming: optionalUnits(r.incoming, 'Incoming (not editable)', r.line),
        committed: optionalUnits(r.committed, 'Committed (not editable)', r.line),
        unavailable: optionalUnits(r.unavailable, 'Unavailable (not editable)', r.line),
        line: r.line,
        onHand: units(r.onHand, t('on-hand'), r.line),
        available: units(r.available, t('available'), r.line),
      };
    });
}

type SnapshotCounts = ReturnType<typeof selectSnapshot>[number];
export function stockBalance({ available, committed, unavailable, onHand }: SnapshotCounts) {
  if (committed === null || unavailable === null) return null;
  const sum = BigInt(available) + BigInt(committed) + BigInt(unavailable);
  return { sum, difference: BigInt(onHand) - sum };
}
