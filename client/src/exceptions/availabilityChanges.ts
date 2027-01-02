import type { checkAvailable } from './available';

export type Selection = { date: string; places: string[]; rows: ReturnType<typeof checkAvailable> };
export function compareAvailability(before: Selection, after: Selection, threshold: string) {
  if (before.date >= after.date) return { error: 'date' } as const;
  if (
    before.places.length !== after.places.length ||
    before.places.some((p) => !after.places.includes(p))
  )
    return { error: 'scope' } as const;
  const limit = Number(threshold);
  if (!/^\d+$/.test(threshold.trim()) || !Number.isSafeInteger(limit))
    return { error: 'limit' } as const;
  const codes = new Set([...before.rows, ...after.rows].map((r) => r.sku));
  const lines = [...codes].flatMap((sku) => {
    const older = before.rows.find((row) => row.sku === sku);
    const newer = after.rows.find((row) => row.sku === sku);
    return before.places.map((place) => {
      const old = older?.sites.find((x) => x.site === place);
      const now = newer?.sites.find((x) => x.site === place);
      const a = old?.value,
        b = now?.value;
      const kind =
        a == null || b == null || a < 0 || b < 0
          ? 'verify'
          : a === 0 && b > 0
            ? 'back'
            : a > limit && b <= limit
              ? 'low'
              : 'other';
      return { sku, place, old, now, fromLine: older?.line, toLine: newer?.line, kind };
    });
  });
  return { lines };
}
