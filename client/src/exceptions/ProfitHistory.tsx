import type { weeklyBrief } from './brief';
import { historyLabel, usd } from './briefText';

type Pair = ReturnType<typeof weeklyBrief>['pairs'][number];

export function ProfitHistory({ pair, selected }: { pair: Pair; selected: boolean }) {
  const { history, sku } = pair;
  if (!history || history.kind === 'limited' || (!selected && history.kind !== 'recovering'))
    return null;
  return (
    <div className="mt-3 rounded-md bg-slate-50 p-2 text-slate-900">
      <p className="font-semibold">
        {selected ? sku + ' · Gross profit by week' : historyLabel(history)}
      </p>
      <div
        aria-hidden="true"
        className="mt-2 grid grid-cols-[1.2fr_1fr_1fr] gap-1 text-xs font-medium"
      >
        <span>Week ending</span>
        <span className="text-right">Gross profit</span>
        <span className="text-right">Change</span>
      </div>
      <ol role="list" aria-label={sku + ' gross profit history'} className="text-xs tabular-nums">
        {history.points.map(({ source, profit, delta }) => (
          <li key={source.week} className="grid grid-cols-[1.2fr_1fr_1fr] gap-1 border-t py-1">
            <span>
              <span className="sr-only">Week ending </span>
              <time dateTime={source.week}>{source.week}</time>
              <span className="block text-slate-600">CSV row {source.row}</span>
            </span>
            <span className="text-right">
              <span className="sr-only">Gross profit </span>
              {usd(profit)}
            </span>
            <span className="text-right">
              {delta === null ? (
                <>
                  <span aria-hidden="true">—</span>
                  <span className="sr-only">Starting week</span>
                </>
              ) : (
                <>
                  <span className="sr-only">Change from prior week </span>
                  {usd(delta, true)}
                </>
              )}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
