import { fixed, promotion, type Quotes } from './promotion';

export function listMargins(quotes: Quotes, goal: string) {
  const target = fixed(goal);
  if (target === null || target > 10000n) return null;
  // Use the undiscounted prices, even if a promotion is invalid.
  const rows = promotion(quotes, '0')!.map(({ sku, price, cost, profit }) => {
    const ceiling = price === null || price === 0n ? null : (price * (10000n - target)) / 10000n;
    const margin = price && profit !== null ? { numerator: profit, denominator: price } : null;
    const meets = ceiling === null || cost === null ? null : cost <= ceiling;
    return { sku, margin, ceiling, meets };
  });
  return rows.sort((a, b) => {
    if (a.margin && b.margin) {
      const diff =
        a.margin.numerator * b.margin.denominator - b.margin.numerator * a.margin.denominator;
      if (diff !== 0n) return diff > 0n ? -1 : 1;
    } else if (a.margin || b.margin) return a.margin ? -1 : 1;
    return a.sku.localeCompare(b.sku);
  });
}
