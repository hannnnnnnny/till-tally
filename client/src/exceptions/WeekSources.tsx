import { t } from '../i18n';
import { sourceLabel, type WeeklyRow } from './weekly';
export function WeekSources({ rows }: { rows: WeeklyRow[] }) {
  const weeks = new Map<string, { count: number; source: string }>();
  for (const row of rows) {
    const label = sourceLabel(row);
    const week = weeks.get(row.week) ?? { count: 0, source: label };
    week.count++;
    if (week.source !== label) week.source = t('Session correction + import');
    weeks.set(row.week, week);
  }
  const dates = [...weeks.keys()].sort().reverse();
  const latest = weeks.get(dates[0]);
  return (
    <details className="rounded-lg bg-slate-50 p-3">
      <summary className="cursor-pointer font-semibold text-blue-700">
        {t('Loaded weeks (')}
        {weeks.size}
        {t(') · sources')}
        {latest && (
          <span className="mt-1 block font-normal text-slate-700">
            {t('Latest ·')} {dates[0]} · {latest.source} · {latest.count}{' '}
            {latest.count === 1 ? t('row') : t('rows')}
          </span>
        )}
      </summary>
      <ul aria-label={t('Loaded weekly sources')} className="mt-2 divide-y divide-slate-200">
        {dates.map((date) => {
          const { count, source } = weeks.get(date)!;
          return (
            <li key={date} className="flex flex-wrap justify-between gap-2 py-1">
              <time dateTime={date}>{date}</time>
              <span>
                {source} · {count} {count === 1 ? t('row') : t('rows')}
              </span>
            </li>
          );
        })}
      </ul>
    </details>
  );
}
