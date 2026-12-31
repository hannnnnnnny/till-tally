import { compareLocations } from './compareLocations';
import type { SnapshotFile } from './inventorySnapshot';
import { requestedUnits, pickupGap } from './pickup';
import { catalog } from './weekly';

export type Requests = Record<string, string>;
export function listedSkus(file: SnapshotFile) {
  const listed = new Set(file.rows.map((row) => row.sku));
  return catalog.filter((sku) => listed.has(sku));
}

// Each comparison is in file location order. A different site cannot cover a short line.
export function checkBasket(file: SnapshotFile, date: string, requests: Requests) {
  const items = listedSkus(file).map((sku) => ({
    sku,
    units: requestedUnits(requests[sku] ?? ''),
  }));
  if (items.some((item) => item.units === 'invalid')) return { kind: 'invalid' } as const;
  const wanted = items.flatMap(({ sku, units }) =>
    typeof units === 'number' ? [{ sku, units }] : [],
  );
  if (wanted.length < 2) return { kind: 'incomplete' } as const;
  const checks = wanted.map(({ sku, units }) => ({
    sku,
    units,
    sites: compareLocations(file, date, sku),
  }));
  const sites = file.locations.map((location, index) => {
    const lines = checks.map(({ sku, units, sites }) => {
      const row = sites[index];
      return { sku, units, row, gap: pickupGap(row, units) };
    });
    const short = lines.some((line) => line.gap !== null && line.gap > 0);
    const uncertain = lines.some((line) => line.gap === null);
    return { location, lines, short, uncertain, covered: !short && !uncertain };
  });
  return { kind: 'checked', sites } as const;
}
