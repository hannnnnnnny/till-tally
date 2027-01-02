import { t } from '../i18n';
import { stockMinimums, type Minimums } from './minimums';
import type { ProductAssessment } from './rules';
import { catalog, sourceLabel, type WeeklyRow } from './weekly';

function source(row?: WeeklyRow) {
  if (!row) return t('No row this week');
  return [
    sourceLabel(row),
    t('Row') + ' ' + row.row,
    row.snapshot === row.week
      ? null
      : row.snapshot
        ? t('Count from another date') + ' ' + row.snapshot
        : t('Verify count date'),
    row.stock ?? t('Verify missing count'),
  ]
    .filter((x) => x !== null)
    .join(' · ');
}
export function MinimumWatch({
  items,
  values,
  change,
  historical,
}: {
  items: ProductAssessment[];
  values: Minimums;
  change: (v: Minimums) => void;
  historical: boolean;
}) {
  const { low, above, verify, invalid } = stockMinimums(items, values);
  const first = items[0];
  if (!first) return null;
  const status = [
    low.length && t('At or below minimum') + ' · ' + low.length,
    verify.length && t('Verify count') + ' · ' + verify.length,
    invalid.length && t('Check minimum') + ' · ' + invalid.length,
    above.length && t('Above minimum') + ' · ' + above.length,
  ]
    .filter(Boolean)
    .join(' / ');
  return (
    <details className="rounded-xl border bg-white p-4 text-sm">
      <summary className="cursor-pointer font-semibold">
        {t('My stock minimums')} · {historical && t('Historical review ·') + ' '}
        {first.week}
        <span aria-live="polite" className="block text-blue-800">
          {status}
        </span>
      </summary>
      <p className="my-3">
        {t(
          'Enter minimum units by SKU. Blank skips a SKU. Zero watches for no stock. Settings clear on reset or reload.',
        )}
      </p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {catalog.map((sku) => (
          <label key={sku} className="min-w-0">
            {sku}
            <span className="sr-only"> {t('Minimum units')}</span>
            <input
              className="mt-1 block w-full rounded-md border border-slate-400 p-2 text-base"
              inputMode="numeric"
              value={values[sku] ?? ''}
              aria-invalid={invalid.includes(sku)}
              onChange={(e) => change({ ...values, [sku]: e.target.value })}
            />
          </label>
        ))}
      </div>
      {invalid.length > 0 && (
        <p role="alert" className="mt-2 text-rose-800">
          {invalid.join(', ')} · {t('Use whole units from 0 to 9007199254740991.')}
        </p>
      )}
      <p className="my-3 text-slate-600">
        {t(
          'Compare week-end on hand with your minimum. Check incoming deliveries before ordering. Differences are not order quantities.',
        )}
      </p>
      <ul className="space-y-2">
        {[...low, ...verify, ...above].map(
          ({ sku, count, difference, minimum, prior, current, previous }) => (
            <li
              key={sku}
              className={
                difference !== null && difference <= 0
                  ? 'rounded-lg bg-amber-50 p-3'
                  : 'rounded-lg bg-slate-50 p-3'
              }
            >
              <strong>
                {sku} ·{' '}
                {difference === null
                  ? t('Verify count')
                  : difference > 0
                    ? t('Above minimum')
                    : prior === null
                      ? t('At or below minimum')
                      : prior > minimum
                        ? t('Newly at or below')
                        : t('Both weeks at or below')}
              </strong>
              <p>
                {t('Minimum units')} {minimum}
              </p>
              {count !== null && (
                <p>
                  {t('Week-end on hand')} {prior ?? '—'} → {count} · {t('On hand vs minimum')}{' '}
                  {String(difference).replace('-', '−')}
                </p>
              )}
              <p className="text-slate-600">
                {first.week} · {source(current)}
              </p>
              {prior !== null && count !== null && (
                <p className="text-slate-600">
                  {first.priorWeek} · {source(previous)}
                </p>
              )}
            </li>
          ),
        )}
      </ul>
    </details>
  );
}
