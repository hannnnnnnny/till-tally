import { t } from '../i18n';
import { sourceLabel, catalog, type WeeklyRow } from './weekly';
import type { ProductAssessment } from './rules';

const cents = (value: number) => BigInt(Math.round(value * 100));

export function amounts(row: WeeklyRow) {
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

type Amounts = ReturnType<typeof amounts>;
function businessTotals(rows: Amounts[]) {
  return {
    sales: rows.reduce((sum, row) => sum + row.sales, 0n),
    refunds: rows.reduce((sum, row) => sum + row.refunds, 0n),
    cost: total(rows.map((row) => row.cost)),
  };
}

function profitBreakdown(
  prior: Pick<Amounts, 'sales' | 'refunds' | 'cost'>,
  now: Pick<Amounts, 'sales' | 'refunds' | 'cost'>,
) {
  if (prior.cost === null || now.cost === null) return null;
  // Refunds and costs are deductions, so an increase reduces gross profit.
  const components = [
    { name: 'discounted sales', amount: now.sales - prior.sales },
    { name: 'refunds', amount: prior.refunds - now.refunds },
    { name: 'net COGS', amount: prior.cost - now.cost },
  ];
  const lowest = components.reduce((min, part) => (part.amount < min ? part.amount : min), 0n);
  const checks = components.filter((part) => part.amount === lowest).map((part) => part.name);
  return { components, checks, lowest };
}

export function currentTotals(assessments: ProductAssessment[]) {
  return weekTotals(assessments.flatMap(({ current }) => (current ? [current] : [])));
}
export function weekTotals(week: WeeklyRow[]) {
  const rows = week.map(amounts);
  return {
    count: rows.length,
    net: total(rows.map((row) => row.net)),
    profit: total(rows.map((row) => row.profit)),
  };
}

function profitHistory(
  item: ProductAssessment,
  previous: WeeklyRow,
  current: WeeklyRow,
  prior: Amounts,
  now: Amounts,
) {
  if (prior.profit === null || now.profit === null) return null;
  const flat = now.profit === prior.profit;
  const { earlier, earlierWeek, hasEarlierWeek } = item;
  if (!earlier) {
    if (flat) return null;
    const reason = hasEarlierWeek
      ? t('No ') + item.sku + t(' row for ') + earlierWeek + '.'
      : t('No weekly rows for ') + earlierWeek + '.';
    return { kind: 'limited', reason } as const;
  }
  const first = amounts(earlier).profit;
  if (first === null)
    return flat
      ? null
      : ({
          kind: 'limited',
          reason:
            t('Missing net COGS for ') +
            item.sku +
            t(' on ') +
            earlierWeek +
            t(' (row ') +
            earlier.row +
            ') · ' +
            sourceLabel(earlier) +
            '.',
        } as const);
  const before = prior.profit - first;
  const latest = now.profit - prior.profit;
  if (latest >= 0n && before >= 0n) return null;
  const kind: 'repeat' | 'new' | 'recovering' | 'stabilized' = flat
    ? 'stabilized'
    : latest > 0n
      ? 'recovering'
      : before < 0n
        ? 'repeat'
        : 'new';
  return {
    kind,
    points: [
      { source: earlier, profit: first, delta: null },
      { source: previous, profit: prior.profit, delta: before },
      { source: current, profit: now.profit, delta: latest },
    ],
  } as const;
}

function returnPriority(items: ProductAssessment[], profitSku?: string) {
  const eligible = items.flatMap(({ sku, findings }) => {
    if (sku === profitSku) return [];
    const rates = findings.find(
      (f) => f.severity === 'yellow' && f.rates?.kind === 'returns',
    )?.rates;
    return rates ? [{ sku, rates }] : [];
  });
  return eligible.sort((a, b) => {
    const left = a.rates.change,
      right = b.rates.change;
    const diff = right.numerator * left.denominator - left.numerator * right.denominator;
    return diff === 0n ? a.sku.localeCompare(b.sku) : diff > 0n ? 1 : -1;
  })[0];
}
export function weeklyBrief(assessments: ProductAssessment[]) {
  const hasPrior = assessments.some((item) => item.previous);
  const pairs = assessments.flatMap((item) => {
    const { sku, current, previous, findings } = item;
    if (!current || !previous) return [];
    const now = amounts(current);
    const prior = amounts(previous);
    return [
      {
        sku,
        history: profitHistory(item, previous, current, prior, now),
        warning: findings.some((finding) => finding.severity === 'yellow'),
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
  const missingRows =
    assessments.length && excluded.length
      ? (['previous', 'current'] as const).flatMap((side) => {
          const week = side === 'previous' ? assessments[0].priorWeek : assessments[0].week;
          const skus = excluded.filter(
            (sku) => !assessments.some((item) => item.sku === sku && item[side]),
          );
          return skus.length ? [{ week, skus }] : [];
        })
      : [];
  const costRows = pairs.length
    ? pairs.flatMap((pair) => [pair.previous, pair.current])
    : assessments.flatMap((item) => (item.current ? [item.current] : []));
  const missingCosts = costRows.filter((row) => row.cogs === null);
  const unpaired = pairs.length
    ? assessments.flatMap(({ current, previous }) => (current && !previous ? [current] : []))
    : [];
  const reported = unpaired.length ? currentTotals(assessments) : null;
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
  const materialDecline =
    excluded.length === 0 &&
    profit !== null &&
    baseline !== null &&
    profit <= -100n &&
    -profit * 10n >= baseline;
  const review = materialDecline && net > 0n;
  const businessReview = materialDecline && net <= 0n;
  // Keep the evidence ranked by loss, even when a different product needs attention.
  const followUp =
    excluded.length === 0 && profit !== null
      ? pairs.find((pair) => pair.profit !== null && pair.profit < 0n && (review || pair.warning))
      : undefined;
  // Disclose equal dollar losses without changing warning eligibility or rank.
  const equalLosses = followUp
    ? pairs.filter((p) => p !== followUp && p.profit === followUp.profit).map((p) => p.sku)
    : [];
  const bridge =
    excluded.length === 0 && profit !== null
      ? profitBreakdown(
          businessTotals(pairs.map((pair) => pair.prior)),
          businessTotals(pairs.map((pair) => pair.now)),
        )
      : null;
  return {
    // A store gain can mask dollar losses even at a steady margin. Keep the
    // playbook selection intact and surface the largest remaining loss(es).
    offsetLosses:
      !excluded.length &&
      profit !== null &&
      profit > 0n &&
      pairs[0]?.profit !== null &&
      pairs[0].profit < 0n &&
      pairs[0].profit !== followUp?.profit
        ? pairs
            .filter((p) => p.profit === pairs[0].profit)
            .map((pair) => ({ pair, change: profitBreakdown(pair.prior, pair.now)! }))
        : [],
    zeroCounts: assessments.filter(
      ({ current, severity }) =>
        current?.stock === 0 && current.snapshot === current.week && severity !== 'red',
    ),
    marginChecks: assessments.flatMap(({ sku, findings }) => {
      const warning = findings.find((f) => f.rates?.kind === 'margin' && f.severity === 'yellow');
      return warning?.rates && sku !== followUp?.sku ? [{ sku, rates: warning.rates }] : [];
    }),
    stockRisks: assessments.filter((item) => item.severity === 'red'),
    returnCheck: returnPriority(assessments, followUp?.sku),
    equalLosses,
    bridge,
    reported,
    priorGaps: assessments.flatMap(({ previous, current }) =>
      !current && previous?.cogs === null ? [previous] : [],
    ),
    reportedGaps: unpaired.filter((row) => row.cogs === null),
    missingCosts,
    missingRows,
    hasPrior,
    followUp,
    breakdown: followUp ? profitBreakdown(followUp.prior, followUp.now) : null,
    pairs,
    excluded,
    previousNet,
    currentNet,
    previousProfit,
    currentProfit,
    net,
    profit,
    review,
    business: businessReview ? bridge : null,
  };
}
