import { t } from '../i18n';
import { ContributionBars } from './ContributionBars';
import type { weeklyBrief } from './brief';
import { usd } from './briefText';

export function BusinessBridge({ brief }: { brief: ReturnType<typeof weeklyBrief> }) {
  const { bridge, profit, previousProfit, currentProfit } = brief;
  if (!bridge) return null;
  return (
    <details className="my-2 rounded-lg bg-slate-50 p-3 text-sm">
      <summary className="cursor-pointer font-semibold text-blue-700">
        {t('Check business totals')}
      </summary>
      <p className="my-2">
        {t('Gross profit across all four SKUs ·')} {usd(previousProfit)} → {usd(currentProfit)}
      </p>
      <ContributionBars change={bridge} />
      <p className="mt-2 border-t pt-2 font-semibold">
        {bridge.components.map((c) => '(' + usd(c.amount, true) + ')').join(' + ')} ={' '}
        {usd(profit, true)}
      </p>
      <p className="mt-1 text-xs text-slate-600">
        {t(
          'Sales use later minus earlier. Refunds and net costs use earlier minus later because they reduce profit.',
        )}
      </p>
    </details>
  );
}
