import { t, currentLanguage } from '../i18n';
import { rateText } from './rates';
import { catalog, sourceLabel } from './weekly';
import { coverEstimate, gapLabel } from './rules';
import type { weeklyBrief, currentTotals } from './brief';

export function usd(value: bigint | null, change = false) {
  if (value === null) return t('Unavailable');
  const sign = value < 0n ? '−' : change && value > 0n ? '+' : '';
  const amount = value < 0n ? -value : value;
  return (
    sign +
    '$' +
    (amount / 100n).toLocaleString('en-US') +
    '.' +
    String(amount % 100n).padStart(2, '0')
  );
}

type Brief = ReturnType<typeof weeklyBrief>;

export function checkTitle(change: NonNullable<Brief['breakdown']>) {
  return t('Check ') + new Intl.ListFormat(currentLanguage()).format(change.checks.map(t));
}
export function check(change: NonNullable<Brief['breakdown']>) {
  return (
    checkTitle(change) +
    ' (' +
    usd(change.lowest) +
    (change.checks.length > 1 ? t(' each') : '') +
    ').'
  );
}

export function contributions(change: NonNullable<Brief['breakdown']>) {
  return change.components.map(({ name, amount }) => t(name) + ' ' + usd(amount, true)).join(' · ');
}

export function decision(brief: Brief) {
  if (brief.excluded.length)
    return (
      t('Partial comparison. ') +
      brief.missingRows
        .map(({ week, skus }) => t('Add rows for ') + week + ' · ' + skus.join(', ') + '.')
        .join(' ') +
      (brief.profit === null ? t(' Supply missing net costs for the matched rows.') : '')
    );
  if (brief.profit === null)
    return (
      t('Gross profit is incomplete. Check net costs for ') +
      brief.pairs
        .filter((p) => p.profit === null)
        .map((p) => p.sku)
        .join(', ') +
      '.'
    );
  if (brief.review) return t('Net sales rose but gross profit fell overall.');
  if (brief.net > 0n && brief.profit < 0n)
    return t('Net sales rose. The overall gross profit decline was below the review threshold.');
  if (brief.profit < 0n) return t('Overall gross profit fell. Net sales did not increase.');
  return brief.profit > 0n
    ? t('Overall gross profit rose.')
    : t('Overall gross profit was unchanged.');
}

export function noComparison(brief: Brief, priorWeek: string) {
  return brief.hasPrior
    ? t('Both weeks have rows but no SKUs in common. ') +
        brief.missingRows
          .map(({ week, skus }) => t('Add rows for ') + week + ' · ' + skus.join(', ') + '.')
          .join(' ')
    : t('No rows for the prior week. Import the week ending ') + priorWeek + t(' to compare.');
}

type History = Brief['pairs'][number]['history'];

export function historyLabel(history: History) {
  if (!history) return '';
  switch (history.kind) {
    case 'repeat':
      return t('Repeat decline · Gross profit fell two weeks in a row.');
    case 'new':
      return t('New decline · Gross profit was flat or up the week before.');
    case 'stabilized':
      return t('Stabilized · Gross profit held flat after a decline.');
    case 'recovering':
      return t('Recovering · Gross profit rose after a decline.');
    case 'limited':
      return t('Limited history · ') + history.reason;
  }
}

export function nextCheck(change: NonNullable<Brief['breakdown']>) {
  if (change.checks.length !== 1)
    return t('Compare the tied entries with both weekly source rows.');
  switch (change.checks[0]) {
    case 'refunds':
      return t('Verify refunds recorded in each week against the refund ledger.');
    case 'net COGS':
      return t('Verify net COGS against cost records and return reversals for both weeks.');
    default:
      return t('Verify discounted sales against the sales records for both weeks.');
  }
}

export function productAction(brief: Brief) {
  const { followUp, breakdown } = brief;
  if (!followUp || !breakdown) return '';
  const label = brief.equalLosses.length
    ? t(' tied with ') +
      new Intl.ListFormat(currentLanguage()).format(brief.equalLosses) +
      t(' for the same gross profit decline')
    : followUp === brief.pairs[0]
      ? t(' had the largest gross profit decline')
      : t(' had a gross profit decline with a warning');
  return (
    followUp.sku +
    label +
    ' (' +
    usd(followUp.profit) +
    '). ' +
    checkTitle(breakdown) +
    t(' · contribution to profit ') +
    usd(breakdown.lowest) +
    (breakdown.checks.length > 1 ? t(' each') : '') +
    '.'
  );
}

export function comparisonBasis(brief: Brief, reported: number, historical = false) {
  const expected = catalog.length;
  if (!brief.pairs.length)
    return (
      (historical ? t('Viewed') : t('Latest')) +
      t(' week only · ') +
      reported +
      '/' +
      expected +
      t(' SKUs reported')
    );
  return (
    (brief.excluded.length ? t('Matched only · ') : '') +
    brief.pairs.length +
    '/' +
    expected +
    ' SKUs' +
    (brief.excluded.length ? '' : t(' matched'))
  );
}

export function reportedGap(row: Brief['reportedGaps'][number]) {
  return (
    t('Unmatched · Check net COGS for ') +
    row.sku +
    ' · ' +
    row.week +
    t(' · CSV row ') +
    row.row +
    ' · ' +
    sourceLabel(row)
  );
}
export function reportedLine(brief: Brief, week: string) {
  const { reported } = brief;
  return reported
    ? t('Reported ') +
        week +
        ' · ' +
        reported.count +
        '/' +
        catalog.length +
        t(' SKUs · Net sales ') +
        usd(reported.net) +
        t(' · Gross profit ') +
        usd(reported.profit)
    : '';
}
export const leadDays = (value: number) => value + (value === 1 ? t(' day') : t(' days'));
export const coverDays = (value: number) =>
  coverEstimate(value) + (coverEstimate(value) === '1' ? t(' day') : t(' days'));

export function marginLabel({ sku, rates }: Brief['marginChecks'][number]) {
  return t('Check gross margin · ') + sku + ' · ' + rateText(rates.change, true);
}
export function offsetLabel({ pair }: Brief['offsetLosses'][number]) {
  return (
    pair.sku +
    t(' gross profit ') +
    usd(pair.profit, true) +
    t(' despite higher store gross profit')
  );
}
export function countCheck(sku: string, week: string) {
  return (
    sku + t(' · 0 on hand on ') + week + t('. Verify the count and receipts. Cover unavailable.')
  );
}
export function summaryText(
  brief: Brief,
  latest: ReturnType<typeof currentTotals>,
  priorWeek: string,
  week: string,
  latestWeek = week,
) {
  const historical = latestWeek !== week;
  const basis = comparisonBasis(brief, latest.count, historical);
  const period = brief.pairs.length
    ? t('Comparison · ') + priorWeek + ' → ' + week + ' · ' + basis
    : basis + ' · ' + week;
  const lines = [
    (historical ? t('Historical review · ') : '') + period + t(' · UTC · USD · Synthetic demo'),
  ];
  for (const stock of brief.stockRisks) {
    const { cover, shortfall } = stock.findings.find((f) => f.severity === 'red') ?? {};
    if (cover === undefined || !shortfall || !stock.current?.lead) continue;
    lines.push(
      t('Stock risk · ') +
        stock.sku +
        ' · ' +
        coverDays(cover) +
        t(' est. cover vs ') +
        leadDays(stock.current.lead) +
        t(' lead time. Est. ') +
        gapLabel(shortfall) +
        t(' at this rate.') +
        (historical ? t(' Review delivery records.') : t(' Check the next delivery date.')),
    );
  }
  for (const item of brief.zeroCounts) lines.push(countCheck(item.sku, item.week));
  if (!brief.pairs.length) {
    lines.push(
      t('Net sales ') + usd(latest.net) + t(' · Gross profit ') + usd(latest.profit),
      noComparison(brief, priorWeek),
    );
  } else {
    lines.push(
      t('Net sales change ') +
        usd(brief.net, true) +
        t(' · Gross profit change ') +
        usd(brief.profit, true),
    );
    if (brief.reported)
      lines.push(reportedLine(brief, week), ...brief.reportedGaps.map(reportedGap));
    if (brief.excluded.length)
      lines.push(
        ...brief.missingRows.map(
          ({ week, skus }) => t('Add rows for ') + week + ' · ' + skus.join(', ') + '.',
        ),
      );
    else if (brief.profit !== null) lines.push(decision(brief));
    if (brief.followUp && brief.breakdown) {
      lines.push(
        t('Product follow-up · ') + productAction(brief) + ' ' + nextCheck(brief.breakdown),
      );
      const { history } = brief.followUp;
      if (history?.kind === 'repeat' || history?.kind === 'new') {
        const [, prior, now] = history.points;
        lines.push(
          historyLabel(history) +
            t(' Weekly changes ending ') +
            prior.source.week +
            ' ' +
            usd(prior.delta, true) +
            t(' and ') +
            now.source.week +
            ' ' +
            usd(now.delta, true) +
            '.',
        );
      }
    }
    if (brief.business) lines.push(t('Business follow-up · ') + check(brief.business));
  }
  for (const loss of brief.offsetLosses)
    lines.push(offsetLabel(loss) + '. ' + check(loss.change) + ' ' + nextCheck(loss.change));
  if (brief.returnCheck) {
    const { sku, rates } = brief.returnCheck;
    lines.push(
      t('Check recorded returns · ') +
        sku +
        ' · ' +
        rateText(rates.change, true) +
        t(' vs prior week. Returns may relate to earlier shipments.'),
    );
  }
  for (const warning of brief.marginChecks)
    lines.push(marginLabel(warning) + t('. Compare costs, discounts and refunds.'));
  lines.push(...brief.priorGaps.map(reportedGap));
  if (brief.missingCosts.length)
    lines.push(
      t('Check missing net COGS · ') +
        brief.missingCosts
          .map((row) => row.sku + ' ' + row.week + t(' (CSV row ') + row.row + ')')
          .join(', '),
    );
  lines.push(t('Provisional · Refunds count when recorded.'));
  return lines.join('\n');
}
