import { t } from '../i18n';
import { sourceLabel } from './weekly';
import type { weeklyBrief } from './brief';
import { historyLabel, usd } from './briefText';

type Pair = ReturnType<typeof weeklyBrief>['pairs'][number];

export function ProfitHistory({ pair, selected }: { pair: Pair; selected: boolean }) {
  const { history, sku } = pair;
  if (
    !history ||
    history.kind === 'limited' ||
    (!selected && history.kind !== 'recovering' && history.kind !== 'stabilized')
  )
    return null;
  return (
    <div className="mt-3 rounded-md bg-slate-50 p-2 text-slate-900">
      <p className="font-semibold">
        {selected ? sku + t(' · Gross profit by week') : historyLabel(history)}
      </p>
      <div
        aria-hidden="true"
        className="mt-2 grid grid-cols-[1.2fr_1fr_1fr] gap-1 text-xs font-medium"
      >
        <span>{t('Week ending')}</span>
        <span className="text-right">{t('Gross profit')}</span>
        <span className="text-right">{t('Change')}</span>
      </div>
      <ol
        role="list"
        aria-label={sku + t(' gross profit history')}
        className="text-xs tabular-nums"
      >
        {history.points.map(({ source, profit, delta }) => (
          <li key={source.week} className="grid grid-cols-[1.2fr_1fr_1fr] gap-1 border-t py-1">
            <span>
              <span className="sr-only">{t('Week ending')} </span>
              <time dateTime={source.week}>{source.week}</time>
              <span className="block text-slate-600">
                {t('CSV row')} {source.row}
                <span className="block">{sourceLabel(source)}</span>
              </span>
            </span>
            <span className="text-right">
              <span className="sr-only">{t('Gross profit')} </span>
              {usd(profit)}
            </span>
            <span className="text-right">
              {delta === null ? (
                <>
                  <span aria-hidden="true">—</span>
                  <span className="sr-only">{t('Starting week')}</span>
                </>
              ) : (
                <>
                  <span className="sr-only">{t('Change from prior week')} </span>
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

// The chart uses one zero line for all three weeks. Only layout uses floats.
export function ProfitBars({ pair }: { pair: Pair }) {
  const { history, sku } = pair;
  if (!history || history.kind === 'limited') return null;
  const values = history.points.map((point) => Number(point.profit));
  const low = Math.min(0, ...values);
  const high = Math.max(0, ...values);
  const scale = 100 / (high - low || 1);
  const zero = -low * scale;
  const description = history.points
    .map(({ source, profit }) => source.week + ' ' + usd(profit))
    .join(', ');
  return (
    <div
      role="img"
      aria-label={sku + t(' gross profit by week in USD: ') + description}
      className="grid grid-cols-[minmax(0,auto)_minmax(15%,1fr)_minmax(0,auto)] items-center gap-x-3 gap-y-1 text-xs tabular-nums"
    >
      {history.points.map(({ source, profit }) => {
        const width = Math.abs(Number(profit)) * scale;
        return (
          <div key={source.week} className="contents">
            <time className="text-slate-600" dateTime={source.week}>
              {source.week}
            </time>
            <div className="relative h-2 rounded-sm bg-slate-100">
              <span
                className={
                  'absolute h-full rounded-sm ' + (profit < 0n ? 'bg-rose-600' : 'bg-indigo-500')
                }
                style={{ left: (profit < 0n ? zero - width : zero) + '%', width: width + '%' }}
              />
              <span
                className="absolute -top-0.5 h-3 border-l border-slate-600"
                style={{ left: zero + '%' }}
              />
            </div>
            <strong className="text-right">{usd(profit)}</strong>
          </div>
        );
      })}
    </div>
  );
}
