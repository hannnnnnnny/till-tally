import june28 from '../../../sample-data/weekly-history/week-2026-06-28.csv?url';
import july5 from '../../../sample-data/weekly-history/week-2026-07-05.csv?url';
import { catalog, type WeeklyRow } from './weekly';

export function NextSample({
  rows,
  june21,
  startingDates,
}: {
  rows: WeeklyRow[];
  june21: string;
  startingDates: readonly string[];
}) {
  const sequence = [
    ['2026-06-21', june21],
    ['2026-06-28', june28],
    ['2026-07-05', july5],
  ];
  const loaded = new Set(rows.map((row) => row.week));
  const dates = [...startingDates, ...sequence.map(([date]) => date)];
  const count = dates.findIndex((date) => !loaded.has(date));
  const coverage = dates
    .filter((week) => loaded.has(week))
    .map((week) => ({
      week,
      missing: catalog.filter((sku) => !rows.some((row) => row.week === week && row.sku === sku)),
    }));
  const partial = coverage.filter((item) => item.missing.length);
  const progress = (
    <div className="text-xs text-slate-600">
      <span className="text-xs text-slate-600">
        Consecutive sample dates · {count === -1 ? dates.length : count}/{dates.length}
      </span>
      <span className="block">
        All {catalog.length} SKUs · {coverage.length - partial.length}/{coverage.length} loaded
        sample dates
      </span>
      {partial.map(({ week, missing }) => (
        <p className="font-medium text-amber-900" key={week}>
          Partial · {week} · Missing {missing.join(', ')}
        </p>
      ))}
    </div>
  );
  const next = sequence.find(([week]) => !loaded.has(week));
  if (!next)
    return (
      <div>
        {progress}
        <p>
          All bundled dates loaded through July 5.{' '}
          {partial.length ? 'Add only missing rows to complete coverage.' : 'Reset to start again.'}
        </p>
      </div>
    );
  const [week, url] = next;
  const gap = [...loaded].some((date) => date > week);
  return (
    <div>
      {progress}
      <a
        className="block font-semibold text-blue-700 underline"
        href={url}
        download={'week-' + week + '.csv'}
      >
        Download {gap ? 'missing' : 'next'} synthetic week · {week}
      </a>
    </div>
  );
}
