import { stockBalance } from './inventorySnapshot';
import type { compareLocations } from './compareLocations';

type LocationCount = ReturnType<typeof compareLocations>[number];

export function requestedUnits(value: string) {
  const text = value.trim();
  if (!text) return null;
  const units = Number(text);
  return /^\d+$/.test(text) && Number.isSafeInteger(units) && units > 0 ? units : 'invalid';
}

// This checks a single reported quantity. A shortage elsewhere does not cancel it.
export function pickupGap(row: LocationCount, units: number) {
  if (row.kind !== 'count') return null;
  const { available, onHand, committed, unavailable } = row.counts;
  if (available < 0 || available > onHand) return null;
  const balance = stockBalance(row.counts);
  if (balance && balance.difference !== 0n) return null;
  if (BigInt(available) + BigInt(committed ?? 0) + BigInt(unavailable ?? 0) > BigInt(onHand))
    return null;
  return Math.max(0, units - available);
}

// Keep ties. The export provides no distance, priority or transfer eligibility.
export function closestCounts(gaps: (number | null)[]) {
  const valid = gaps.filter((gap): gap is number => gap !== null);
  if (!valid.length) return null;
  const gap = Math.min(...valid);
  return { gap, indices: gaps.flatMap((value, index) => (value === gap ? [index] : [])) };
}
