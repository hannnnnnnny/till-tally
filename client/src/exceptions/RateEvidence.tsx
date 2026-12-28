import { t } from '../i18n';
import { usd } from './briefText';
import { rateText, type RateComparison } from './rates';

export function RateEvidence({
  rates,
  priorWeek,
  week,
}: {
  rates: RateComparison;
  priorWeek: string;
  week: string;
}) {
  const rows = [
    { week: priorWeek, value: rates.prior },
    { week, value: rates.current },
  ].map((row) => ({ ...row, ratio: Number(row.value.numerator) / Number(row.value.denominator) }));
  const maximum = Math.max(0, ...rows.map((row) => row.ratio));
  const minimum = Math.min(0, ...rows.map((row) => row.ratio));
  const scale = 100 / (maximum - minimum || 1);
  const zero = -minimum * scale;
  const margin = rates.kind === 'margin';
  const label = margin ? t('Gross profit / net sales') : t('Recorded returns / shipped');
  const amount = (n: bigint) => (margin ? usd(n) : String(n));
  return (
    <div
      role="group"
      aria-label={label}
      className="my-2 rounded-lg bg-slate-50 p-3 text-xs tabular-nums"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-1 font-semibold">
        <span>{label}</span>
        <span>
          <span className="sr-only">{t('Change in percentage points')} </span>
          {rateText(rates.change, true)}
        </span>
      </div>
      {rows.map(({ week: date, value, ratio }) => (
        <div
          key={date}
          className="mt-2 grid grid-cols-[minmax(0,auto)_minmax(0,1fr)_minmax(0,auto)] items-center gap-x-2 gap-y-1"
        >
          <time dateTime={date}>{date}</time>
          <span className="text-right">
            {amount(value.numerator)} / {amount(value.denominator)}
          </span>
          <strong className="text-right">{rateText(value)}</strong>
          <span aria-hidden="true" className="relative col-span-3 h-1.5 rounded bg-slate-200">
            <span
              className={'absolute h-full rounded ' + (ratio < 0 ? 'bg-rose-600' : 'bg-indigo-600')}
              style={{
                left: Math.min(zero, zero + ratio * scale) + '%',
                width: Math.abs(ratio) * scale + '%',
              }}
            />
            {minimum < 0 && (
              <span
                className="absolute -top-0.5 h-2.5 border-l border-slate-800"
                style={{ left: zero + '%' }}
              />
            )}
          </span>
        </div>
      ))}
      {!margin && (
        <p className="mt-2 text-slate-600">
          {t(
            'Returns count when recorded. They can come from earlier shipments, so the rate can exceed 100%.',
          )}
        </p>
      )}
    </div>
  );
}
