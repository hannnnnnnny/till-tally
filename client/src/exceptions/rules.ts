import { rateComparison, type RateComparison } from './rates';
import { sourceLabel, type WeeklyRow } from './weekly';

export const ruleVersion = 1;
export type Severity = 'red' | 'yellow' | 'insufficient_data' | 'normal';
export type Finding = {
  severity: Severity;
  cover?: number;
  rates?: RateComparison;
  // (lead × shipped − 7 × stock) / shipped days, or / 7 units.
  shortfall?: { numerator: bigint; shipped: bigint };
  rule: string;
  explanation: string;
  action: string;
};
export type ProductAssessment = {
  sku: string;
  current?: WeeklyRow;
  previous?: WeeklyRow;
  earlier?: WeeklyRow;
  earlierWeek: string;
  hasEarlierWeek: boolean;
  week: string;
  priorWeek: string;
  findings: Finding[];
  severity: Severity;
};
export const priority: Severity[] = ['red', 'yellow', 'insufficient_data', 'normal'];
function missing(
  rule: string,
  reason: string,
  action = 'Check the weekly file for this SKU.',
): Finding {
  return {
    rule,
    severity: 'insufficient_data',
    explanation: reason,
    action,
  };
}
// Compare fractions by exact integer products, including at the ten-point boundary.
function risesTenPoints(n: number, d: number, oldN: number, oldD: number) {
  return 10n * (BigInt(n) * BigInt(oldD) - BigInt(oldN) * BigInt(d)) >= BigInt(d) * BigInt(oldD);
}
export function gapLabel(gap: NonNullable<Finding['shortfall']>) {
  const { numerator, shipped } = gap;
  // Round only the displayed estimate, including exact half steps such as 1.005 days.
  const hundredths = (100n * numerator + shipped / 2n) / shipped;
  const days = hundredths / 100n;
  const fraction = String(hundredths % 100n)
    .padStart(2, '0')
    .replace(/0+$/, '');
  const duration =
    numerator * 100n < shipped
      ? '<0.01 days'
      : days.toLocaleString('en-US') +
        (fraction ? '.' + fraction : '') +
        (hundredths === 100n ? ' day' : ' days');
  if (numerator > BigInt(Number.MAX_SAFE_INTEGER)) return duration + ' short';
  const tenths = (numerator * 10n + 3n) / 7n;
  const units = (tenths / 10n).toLocaleString('en-US') + (tenths % 10n ? '.' + (tenths % 10n) : '');
  return duration + ' short · ' + units + (tenths === 10n ? ' unit' : ' units');
}
function stock(r: WeeklyRow): Finding {
  const rule = 'Stock cover';
  if (r.stock === null || r.snapshot !== r.week || r.lead === null || !r.shipped) {
    const gaps = [
      r.stock === null && 'missing on-hand count',
      r.snapshot !== r.week &&
        (r.snapshot ? 'snapshot dated ' + r.snapshot : 'missing snapshot date'),
      r.lead === null && 'missing supplier lead time (days)',
      !r.shipped && 'zero shipped units give no measurable rate',
    ].filter(Boolean);
    return missing(
      rule,
      r.week + ' · ' + gaps.join(' · ') + '.',
      !r.shipped
        ? 'Check the shipment record. Keep a verified zero.'
        : 'Check the dated count and supplier records. Leave unknowns blank.',
    );
  }
  const velocity = r.shipped / 7;
  const cover = r.stock / velocity;
  const shipped = BigInt(r.shipped);
  const numerator = BigInt(r.lead) * shipped - BigInt(r.stock) * 7n;
  const belowLead = numerator > 0n;
  let action = 'Check the next delivery date and the latest stock count.';
  if (belowLead) {
    const gap = Number(numerator) / r.shipped;
    const days = Math.round(gap);
    const duration = gap < 1 ? 'less than a day' : `about ${days} ${days === 1 ? 'day' : 'days'}`;
    action =
      `At this shipping rate, stock cover falls ${duration} short of the supplier lead time. ` +
      'Check whether stock is on the way and confirm the earliest delivery date with your supplier.';
  }
  return {
    rule,
    severity: belowLead ? 'red' : 'normal',
    cover,
    shortfall: belowLead ? { numerator, shipped } : undefined,
    explanation:
      r.stock +
      ' units ÷ (' +
      r.shipped +
      ' shipped / 7 days) = ' +
      Number(cover.toFixed(2)) +
      ' estimated days of cover. Supplier lead time is ' +
      r.lead +
      ' days. Alert when cover is below lead time.',
    action,
  };
}
function missingPrior(rule: string, week: string) {
  return missing(
    rule,
    'No matching SKU for ' + week + '.',
    'Check the prior weekly file for this SKU.',
  );
}
function returns(r: WeeklyRow, priorWeek: string, p?: WeeklyRow): Finding {
  const rule = 'Returns spike';
  if (!p) return missingPrior(rule, priorWeek);
  if (r.shipped < 20 || p.shipped < 20)
    return missing(
      rule,
      [p, r]
        .filter((row) => row.shipped < 20)
        .map((row) => row.week + ' · ' + row.shipped + ' shipped')
        .join(' / ') + '.',
      'No comparison below 20 shipped units in either week.',
    );
  const rates = rateComparison('returns', p.returned, p.shipped, r.returned, r.shipped);
  return {
    rule,
    rates,
    severity: risesTenPoints(r.returned, r.shipped, p.returned, p.shipped) ? 'yellow' : 'normal',
    explanation:
      r.returned +
      ' / ' +
      r.shipped +
      ' units returned this week versus ' +
      p.returned +
      ' / ' +
      p.shipped +
      ' in the prior week; change ' +
      ((100 * Number(rates.change.numerator)) / Number(rates.change.denominator)).toFixed(2) +
      ' percentage points. Alert at an increase of 10 points or more.',
    action: 'Inspect the return records for the two weeks.',
  };
}
function margin(r: WeeklyRow, priorWeek: string, p?: WeeklyRow): Finding {
  const rule = 'Gross margin decline';
  if (!p) return missingPrior(rule, priorWeek);
  if (r.cogs === null || p.cogs === null)
    return missing(
      rule,
      'Missing net COGS · ' +
        [p, r]
          .filter((row) => row.cogs === null)
          .map((row) => row.week + ' (row ' + row.row + ') · ' + sourceLabel(row))
          .join(', ') +
        '.',
      'Verify net cost records. Use zero only when measured.',
    );
  const current = Math.round(r.sales * 100) - Math.round(r.refunds * 100);
  const previous = Math.round(p.sales * 100) - Math.round(p.refunds * 100);
  if (current <= 0 || previous <= 0)
    return missing(
      rule,
      'Nonpositive net sales · ' +
        [previous <= 0 && p.week, current <= 0 && r.week].filter(Boolean).join(', ') +
        '.',
      'Margin needs positive net sales in both weeks.',
    );
  const profit = current - Math.round(r.cogs * 100),
    priorProfit = previous - Math.round(p.cogs * 100);
  return {
    rule,
    rates: rateComparison('margin', priorProfit, previous, profit, current),
    severity: risesTenPoints(priorProfit, previous, profit, current) ? 'yellow' : 'normal',
    explanation:
      'Current profit / net sales: ' +
      profit / 100 +
      ' / ' +
      current / 100 +
      ' (' +
      ((100 * profit) / current).toFixed(2) +
      '%). Prior: ' +
      priorProfit / 100 +
      ' / ' +
      previous / 100 +
      ' (' +
      ((100 * priorProfit) / previous).toFixed(2) +
      '%). Alert at a decline of 10 percentage points or more.',
    action: 'Compare purchase costs, discounts and refunds.',
  };
}
function order(a: ProductAssessment, b: ProductAssessment) {
  const rank = priority.indexOf(a.severity) - priority.indexOf(b.severity);
  if (rank) return rank;
  if (a.severity === 'red') {
    const left = a.findings.find((f) => f.shortfall)?.shortfall;
    const right = b.findings.find((f) => f.shortfall)?.shortfall;
    if (left && right) {
      const delta = right.numerator * left.shipped - left.numerator * right.shipped;
      if (delta !== 0n) return delta > 0n ? 1 : -1;
    }
  }
  return a.sku.localeCompare(b.sku);
}
export function assess(rows: WeeklyRow[]): ProductAssessment[] {
  if (!rows.length) return [];
  const week = rows.reduce((latest, r) => (r.week > latest ? r.week : latest), rows[0].week);
  const date = new Date(week + 'T00:00:00Z');
  date.setUTCDate(date.getUTCDate() - 7);
  const priorWeek = date.toISOString().slice(0, 10);
  date.setUTCDate(date.getUTCDate() - 7);
  const earlierWeek = date.toISOString().slice(0, 10);
  const earlierRows = rows.filter((row) => row.week === earlierWeek);
  return [...new Set(rows.map((r) => r.sku))]
    .map((sku) => {
      const current = rows.find((r) => r.week === week && r.sku === sku),
        previous = rows.find((r) => r.week === priorWeek && r.sku === sku);
      const earlier = earlierRows.find((row) => row.sku === sku);
      const findings = current
        ? [
            stock(current),
            returns(current, priorWeek, previous),
            margin(current, priorWeek, previous),
          ]
        : [missing('Weekly coverage', 'No matched row for ' + week + '.')];
      const severity = priority.find((s) => findings.some((f) => f.severity === s)) ?? 'normal';
      return {
        sku,
        current,
        previous,
        earlier,
        earlierWeek,
        hasEarlierWeek: earlierRows.length > 0,
        week,
        priorWeek,
        findings,
        severity,
      };
    })
    .sort(order);
}
