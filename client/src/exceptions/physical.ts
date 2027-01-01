import type { selectSnapshot } from './inventorySnapshot';
export type CountRoster = ReturnType<typeof selectSnapshot>;
export function physicalReview(rows: CountRoster, entries: Record<string, string>) {
  const items = rows.map(({ sku, line, onHand }) => {
    const input = entries[sku] ?? '';
    const valid = /^\d+$/.test(input) && Number.isSafeInteger(Number(input));
    const quantity = valid ? Number(input) : null;
    const difference = quantity === null ? null : BigInt(quantity) - BigInt(onHand);
    return { sku, line, onHand, input, quantity, difference, invalid: !valid && input !== '' };
  });
  return {
    items,
    outstanding: items.filter((x) => x.quantity === null),
    differences: items.filter((x) => x.difference !== null && x.difference !== 0n),
  };
}
