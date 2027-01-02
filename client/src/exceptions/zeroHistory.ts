import type { WeeklyRow } from './weekly';

// The weekly contract accepts at most one count per SKU and Sunday.
// Missing Sundays belong in the denominator only.
export function zeroHistory(rows: WeeklyRow[], sku: string, week: string) {
  const observations = rows.filter(
    (r) => r.sku === sku && r.week <= week && r.snapshot === r.week && r.stock !== null,
  );
  if (!observations.some((r) => r.week === week && r.stock === 0)) return null;
  const positive = observations
    .filter((r) => r.stock! > 0)
    .sort((a, b) => b.week.localeCompare(a.week))[0];
  if (!positive) return null;
  const zeros = observations.filter((r) => r.week > positive.week && r.stock === 0).length;
  const sundays = (Date.parse(week) - Date.parse(positive.week)) / 604800000;
  return { positive, zeros, sundays };
}
