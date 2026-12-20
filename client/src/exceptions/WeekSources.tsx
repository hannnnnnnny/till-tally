import type { WeeklyRow } from './weekly';
export function WeekSources({ rows }: { rows: WeeklyRow[] }) {
  const weeks = new Map<string, { count: number; source: string }>();
  for (const row of rows) {
    const week = weeks.get(row.week) ?? { count: 0, source: 'Session import' };
    week.count++;
    if (row.source) week.source = row.source;
    weeks.set(row.week, week);
  }
  return (
    <details className="rounded-lg bg-slate-50 p-3">
      <summary className="cursor-pointer font-semibold text-blue-700">
        Loaded weeks ({weeks.size}) · sources
      </summary>
      <ul aria-label="Loaded weekly sources" className="mt-2 divide-y divide-slate-200">
        {[...weeks.keys()]
          .sort()
          .reverse()
          .map((date) => {
            const { count, source } = weeks.get(date)!;
            return (
              <li key={date} className="flex flex-wrap justify-between gap-2 py-1">
                <time dateTime={date}>{date}</time>
                <span>
                  {source} · {count} {count === 1 ? 'row' : 'rows'}
                </span>
              </li>
            );
          })}
      </ul>
    </details>
  );
}
