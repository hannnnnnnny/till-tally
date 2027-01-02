import type { ProductAssessment } from './rules';
import { catalog, type WeeklyRow } from './weekly';

export type Minimums = Record<string, string>;
function dated(row?: WeeklyRow) {
  return row && row.snapshot === row.week ? row.stock : null;
}
export function stockMinimums(items: ProductAssessment[], inputs: Minimums) {
  const invalid: string[] = [];
  const lines = catalog.flatMap((sku) => {
    const value = inputs[sku]?.trim();
    if (!value) return [];
    const minimum = Number(value);
    if (!/^\d+$/.test(value) || !Number.isSafeInteger(minimum)) {
      invalid.push(sku);
      return [];
    }
    const item = items.find((a) => a.sku === sku);
    const count = dated(item?.current);
    const prior = dated(item?.previous);
    const difference = count === null ? null : count - minimum;
    return [
      { sku, minimum, count, prior, difference, current: item?.current, previous: item?.previous },
    ];
  });
  const low = lines
    .filter((l) => l.difference !== null && l.difference <= 0)
    .sort((a, b) => a.difference! - b.difference!);
  const verify = lines.filter((l) => l.count === null);
  const above = lines.filter((l) => l.difference !== null && l.difference > 0);
  return { invalid, low, verify, above };
}
