import { t } from '../i18n';
import { sampleSubset } from './sampleRecovery';
import june21Text from '../../public/samples/week-2026-06-21.csv?raw';
import june28Text from '../../../sample-data/weekly-history/week-2026-06-28.csv?raw';
import july5Text from '../../../sample-data/weekly-history/week-2026-07-05.csv?raw';
import june28 from '../../../sample-data/weekly-history/week-2026-06-28.csv?url';
import july5 from '../../../sample-data/weekly-history/week-2026-07-05.csv?url';
import { catalog, type WeeklyRow } from './weekly';

const fixtureText: Record<string, string> = {
  '2026-06-21': june21Text,
  '2026-06-28': june28Text,
  '2026-07-05': july5Text,
};
function RecoveryLink({ week, missing }: { week: string; missing: string[] }) {
  const csv = fixtureText[week] && sampleSubset(fixtureText[week], week, missing);
  if (!csv) return null;
  return (
    <a
      className="block w-fit py-2 font-semibold text-blue-700 underline"
      href={'data:text/csv;charset=utf-8,' + encodeURIComponent(csv)}
      download={'missing-' + week + '.csv'}
    >
      {t('Download')} {missing.length} {t('missing sample')}{' '}
      {missing.length === 1 ? t('row') : t('rows')} · {week}
    </a>
  );
}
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
        {t('Consecutive sample dates ·')} {count === -1 ? dates.length : count}/{dates.length}
      </span>
      <span className="block">
        {t('All')} {catalog.length} {t('SKUs ·')} {coverage.length - partial.length}/
        {coverage.length} {t('loaded sample dates')}
      </span>
      {partial.map(({ week, missing }) => (
        <p className="font-medium text-amber-900" key={week}>
          {t('Partial ·')} {week} {t('· Missing')} {missing.join(', ')}
          <RecoveryLink week={week} missing={missing} />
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
          {t('All bundled dates loaded through July 5.')}{' '}
          {partial.length
            ? t('Add only missing rows to complete coverage.')
            : t('Reset to start again.')}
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
        {t('Download')} {gap ? t('missing') : t('next')} {t('synthetic week ·')} {week}
      </a>
    </div>
  );
}
