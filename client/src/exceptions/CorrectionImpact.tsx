import type { Replacement, WeeklyRow } from './weekly';
import { weekTotals } from './brief';
import { usd } from './briefText';

export function CorrectionImpact({ rows, plan }: { rows: WeeklyRow[]; plan: Replacement }) {
  const before = weekTotals(rows.filter((r) => r.week === plan.week));
  const after = weekTotals(plan.incoming);
  const count = new Set(plan.changes.map((change) => change.sku)).size;
  return (
    <div className="rounded-lg bg-slate-50 p-3">
      <p className="font-semibold">
        <time dateTime={plan.week}>{plan.week}</time> · Totals for all {after.count}{' '}
        {after.count === 1 ? 'row' : 'rows'}
      </p>
      <p className="mb-2 text-xs">
        {count} of {after.count} rows changed · Saved → proposed (USD)
      </p>
      <dl>
        {(['net', 'profit'] as const).map((key) => {
          const from = before[key],
            to = after[key];
          return (
            <div key={key} className="flex flex-wrap justify-between gap-1">
              <dt>{key === 'net' ? 'Net sales' : 'Gross profit'}</dt>
              <dd>
                {usd(from)} → {usd(to)}
                {from !== null && to !== null && <strong> ({usd(to - from, true)})</strong>}
              </dd>
            </div>
          );
        })}
      </dl>
      {(before.profit === null || after.profit === null) && (
        <p>Missing net costs prevent a profit comparison.</p>
      )}
    </div>
  );
}
