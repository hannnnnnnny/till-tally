import { LocalizedError } from '../i18n';
import { selectSnapshot, type SnapshotFile } from './inventorySnapshot';

// Group only the requested SKU. A different variant cannot supply a missing count.
export function compareLocations(file: SnapshotFile, date: string, sku: string) {
  const grouped = new Map<string, SnapshotFile['rows']>();
  for (const row of file.rows) {
    if (row.sku !== sku) continue;
    const group = grouped.get(row.location) ?? [];
    group.push(row);
    grouped.set(row.location, group);
  }
  return file.locations.map((location) => {
    const rows = grouped.get(location);
    if (!rows) return { location, kind: 'missing' } as const;
    try {
      const [counts] = selectSnapshot({ locations: [location], rows }, location, date);
      return { location, kind: 'count', counts } as const;
    } catch (error) {
      if (!(error instanceof LocalizedError)) throw error;
      return { location, kind: 'invalid', error } as const;
    }
  });
}

export function locationTotals(rows: ReturnType<typeof compareLocations>) {
  if (!rows.length) return null;
  let onHand = 0n,
    available = 0n;
  for (const row of rows) {
    if (row.kind !== 'count') return null;
    onHand += BigInt(row.counts.onHand);
    available += BigInt(row.counts.available);
  }
  return { onHand, available };
}
