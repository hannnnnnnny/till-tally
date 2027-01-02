import { compareLocations } from './compareLocations';
import { stockBalance, type SnapshotFile, type selectSnapshot } from './inventorySnapshot';
export type Policy = { minimum: string; maximum: string; reserve: string };
export function parsePolicy(values: Policy) {
  const parse = (raw: string) =>
    /^\d+$/.test(raw.trim()) && Number.isSafeInteger(Number(raw)) ? Number(raw) : null;
  const minimum = parse(values.minimum),
    maximum = parse(values.maximum),
    reserve = parse(values.reserve);
  if (minimum === null || maximum === null || reserve === null || minimum > maximum) return null;
  return { minimum, maximum, reserve };
}
type Count = ReturnType<typeof selectSnapshot>[number];
function balanced(row: Count) {
  return row.available >= 0 && stockBalance(row)?.difference === 0n;
}
export function transferReview(
  file: SnapshotFile,
  date: string,
  destination: string,
  source: string,
  values: Policy,
) {
  const policy = parsePolicy(values);
  if (
    !policy ||
    !file.locations.includes(source) ||
    !file.locations.includes(destination) ||
    source === destination
  )
    return null;
  const { minimum, maximum, reserve } = policy;
  const skus = new Set(
    file.rows.filter((row) => row.location === destination).map((row) => row.sku),
  );
  return [...skus]
    .map((sku) => {
      const counts = compareLocations(file, date, sku);
      const from = counts.find((row) => row.location === source);
      const to = counts.find((row) => row.location === destination);
      const a = from?.kind === 'count' ? from.counts : null;
      const b = to?.kind === 'count' ? to.counts : null;
      const evidence = { sku, a, b };
      if (!a || !b || !balanced(a) || !balanced(b) || b.incoming !== 0)
        return { ...evidence, plan: null };
      const need = b.available < minimum ? maximum - b.available : 0;
      const spare = Math.max(0, a.available - reserve);
      const units = Math.min(need, spare);
      return {
        ...evidence,
        plan: {
          need,
          spare,
          units,
          left: need - units,
          afterSource: a.available - units,
          afterDestination: b.available + units,
        },
      };
    })
    .sort((a, b) => (b.plan?.units ?? -1) - (a.plan?.units ?? -1));
}
