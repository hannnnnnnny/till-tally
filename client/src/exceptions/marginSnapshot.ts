import { t } from '../i18n';
import { amounts } from './brief';
import { usd } from './briefText';
import { rateText } from './rates';
import type { ProductAssessment } from './rules';
import { sourceLabel } from './weekly';

// Independent of comparison eligibility and the change-based exception queue.
export function marginSnapshot(assessments: ProductAssessment[]) {
  return assessments
    .flatMap(({ current }) => {
      if (!current) return [];
      const { profit, cost, net, refunds } = amounts(current);
      const loss = profit !== null && profit < 0n;
      const margin =
        profit !== null && net > 0n
          ? rateText({ numerator: profit, denominator: net })
          : t('Unavailable');
      const action = !loss
        ? null
        : refunds > 0n
          ? t('Check refund dates and cost reversals before changing prices.')
          : t('Check discounts and recorded costs against selling prices.');
      const result = [
        current.sku,
        t('Gross profit') + ' ' + usd(profit),
        t('Gross margin') + ' ' + margin,
      ].join(' · ');
      const evidence = [
        t('Net sales') + ' ' + usd(net),
        t('Refunds') + ' ' + usd(refunds),
        t('Net COGS (USD)') + ' ' + usd(cost),
        sourceLabel(current) + ' · ' + t('row') + ' ' + current.row,
      ].join(' · ');
      return [{ sku: current.sku, profit, result, evidence, action }];
    })
    .sort((a, b) => {
      if (a.profit === b.profit) return a.sku.localeCompare(b.sku);
      if (a.profit === null) return 1;
      if (b.profit === null) return -1;
      return a.profit < b.profit ? -1 : 1;
    });
}
