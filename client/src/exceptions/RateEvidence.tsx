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
  const label = 'Recorded returns / shipped';
  return (
    <div
      role="group"
      aria-label={label}
      className="my-2 rounded-lg bg-slate-50 p-3 text-xs tabular-nums"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-1 font-semibold">
        <span>{label}</span>
        <span>
          <span className="sr-only">Change in percentage points </span>
          {rateText(rates.change, true)}
        </span>
      </div>
      {rows.map(({ week: date, value, ratio }) => (
        <div
          key={date}
          className="mt-2 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1"
        >
          <time dateTime={date}>{date}</time>
          <span className="text-right">
            {String(value.numerator)} / {String(value.denominator)}
          </span>
          <strong className="text-right">{rateText(value)}</strong>
          <span aria-hidden="true" className="relative col-span-3 h-1.5 rounded bg-slate-200">
            <span
              className="absolute h-full rounded bg-indigo-600"
              style={{ left: zero + '%', width: ratio * scale + '%' }}
            />
          </span>
        </div>
      ))}
      <p className="mt-2 text-slate-600">
        Returns are recorded by event date and may include earlier shipments. The rate can exceed
        100%.
      </p>
    </div>
  );
}
