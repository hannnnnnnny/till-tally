import { catalog, type WeeklyRow } from './weekly';
import type { ProductAssessment } from './rules';

const cents = (value: number) => BigInt(Math.round(value * 100));

function amounts(row: WeeklyRow) {
  const refunds = cents(row.refunds);
  const sales = cents(row.sales);
  const net = sales - refunds;
  const cost = row.cogs === null ? null : cents(row.cogs);
  return { sales, refunds, net, cost, profit: cost === null ? null : net - cost };
}

function difference(current: bigint | null, previous: bigint | null) {
  return current === null || previous === null ? null : current - previous;
}

function total(values: (bigint | null)[]) {
  let sum = 0n;
  for (const value of values) {
    if (value === null) return null;
    sum += value;
  }
  return sum;
}

export function currentTotals(assessments: ProductAssessment[]) {
  const rows = assessments.flatMap(({ current }) => (current ? [amounts(current)] : []));
  return {
    count: rows.length,
    net: total(rows.map((row) => row.net)),
    profit: total(rows.map((row) => row.profit)),
  };
}

export function weeklyBrief(assessments: ProductAssessment[]) {
  const pairs = assessments.flatMap(({ sku, current, previous }) => {
    if (!current || !previous) return [];
    const now = amounts(current);
    const prior = amounts(previous);
    return [
      {
        sku,
        current,
        previous,
        now,
        prior,
        net: now.net - prior.net,
        profit: difference(now.profit, prior.profit),
      },
    ];
  });
  const excluded = catalog.filter((sku) => !pairs.some((pair) => pair.sku === sku));
  const previousProfit = total(pairs.map(({ prior }) => prior.profit));
  const currentProfit = total(pairs.map(({ now }) => now.profit));
  const previousNet = pairs.reduce((sum, pair) => sum + pair.prior.net, 0n);
  const currentNet = pairs.reduce((sum, pair) => sum + pair.now.net, 0n);
  const net = currentNet - previousNet;
  const profit = difference(currentProfit, previousProfit);
  // Rank by the largest drag on profit first. With incomplete costs compare sales only.
  pairs.sort((a, b) => {
    const change = profit === null ? a.net - b.net : a.profit! - b.profit!;
    return Number(change) || a.sku.localeCompare(b.sku);
  });
  const baseline =
    previousProfit !== null && previousProfit < 0n ? -previousProfit : previousProfit;
  const review =
    excluded.length === 0 &&
    net > 0n &&
    profit !== null &&
    baseline !== null &&
    profit <= -100n &&
    -profit * 10n >= baseline;
  return {
    pairs,
    excluded,
    previousNet,
    currentNet,
    previousProfit,
    currentProfit,
    net,
    profit,
    review,
  };
}
