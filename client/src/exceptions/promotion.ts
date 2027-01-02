import { catalog } from './weekly';
export type Quotes = Record<string, { price: string; cost: string }>;
// Decimal input directly to cents or basis points. Bound length before BigInt.
export function fixed(text: string) {
  const value = text.trim();
  if (!/^\d{1,12}(\.\d{1,2})?$/.test(value)) return null;
  const [whole, fraction = ''] = value.split('.');
  return BigInt(whole + fraction.padEnd(2, '0'));
}
export function promotion(quotes: Quotes, percent: string) {
  const rate = fixed(percent);
  if (rate === null || rate > 10000n) return null;
  const lines = catalog.flatMap((sku) => {
    const quote = quotes[sku];
    if (!quote || (!quote.price.trim() && !quote.cost.trim())) return [];
    const price = fixed(quote.price);
    const cost = fixed(quote.cost);
    const saving = price === null ? null : (price * rate + 5000n) / 10000n;
    const after = price !== null && saving !== null ? price - saving : null;
    const profit = after !== null && cost !== null ? after - cost : null;
    return [{ sku, price, cost, saving, after, profit }];
  });
  // Surface losses first. Never sort missing inputs as zero.
  return lines.sort((a, b) => {
    if (a.profit === b.profit) return a.sku.localeCompare(b.sku);
    if (a.profit === null) return b.profit! < 0n ? 1 : -1;
    if (b.profit === null) return a.profit < 0n ? -1 : 1;
    return a.profit < b.profit ? -1 : 1;
  });
}
