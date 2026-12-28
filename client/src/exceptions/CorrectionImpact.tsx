import { t } from '../i18n';
import type { Replacement, WeeklyRow } from './weekly';
import { amounts, weekTotals } from './brief';
import { usd } from './briefText';

export function CorrectionImpact({ rows, plan }: { rows: WeeklyRow[]; plan: Replacement }) {
  const before = weekTotals(rows.filter((r) => r.week === plan.week));
  const after = weekTotals(plan.incoming);
  const count = new Set(plan.changes.map((change) => change.sku)).size;
  return (
    <div className="rounded-lg bg-slate-50 p-3">
      <p className="font-semibold">
        <time dateTime={plan.week}>{plan.week}</time> {t('· Totals for all')} {after.count}{' '}
        {after.count === 1 ? t('row') : t('rows')}
      </p>
      <p className="mb-2 text-xs">
        {count} {t('of')} {after.count} {t('rows changed · Saved → proposed (USD)')}
      </p>
      <dl>
        {(['net', 'profit'] as const).map((key) => {
          const from = before[key],
            to = after[key];
          return (
            <div key={key} className="flex flex-wrap justify-between gap-1">
              <dt>{key === 'net' ? t('Net sales') : t('Gross profit')}</dt>
              <dd>
                {usd(from)} → {usd(to)}
                {from !== null && to !== null && <strong> ({usd(to - from, true)})</strong>}
              </dd>
            </div>
          );
        })}
      </dl>
      {(before.profit === null || after.profit === null) && (
        <p>{t('Missing net costs prevent a profit comparison.')}</p>
      )}
    </div>
  );
}

export function CorrectionProducts({ rows, plan }: { rows: WeeklyRow[]; plan: Replacement }) {
  return (
    <details className="mt-2">
      <summary className="cursor-pointer py-1 font-semibold text-blue-700">
        {t('Check changed product totals')}
      </summary>
      <ul className="divide-y">
        {plan.incoming.map((row) => {
          if (!plan.changes.some((change) => change.sku === row.sku)) return null;
          const saved = rows.find((r) => r.week === row.week && r.sku === row.sku)!;
          const prior = amounts(saved),
            now = amounts(row);
          return (
            <li key={row.sku} className="py-2">
              <strong>{row.sku}</strong> {t('· row')} {saved.row} → {row.row}
              <p>
                {t('Net sales')} {usd(prior.net)} → {usd(now.net)}
              </p>
              <p>
                {t('Gross profit')} {usd(prior.profit)} → {usd(now.profit)}
              </p>
            </li>
          );
        })}
      </ul>
    </details>
  );
}
