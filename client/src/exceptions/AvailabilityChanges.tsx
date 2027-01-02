import { useState } from 'react';
import { t } from '../i18n';
import { compareAvailability, type Selection } from './availabilityChanges';
const labels = {
  low: 'Newly at or below limit',
  back: 'Zero to positive',
  verify: 'Check source cells',
  other: 'Other comparable counts',
};
function value(cell?: Selection['rows'][number]['sites'][number]) {
  if (!cell) return t('Missing SKU row');
  if (cell.value !== null) return String(cell.value);
  return t(
    cell.kind === 'missing'
      ? 'Check a missing quantity'
      : cell.kind === 'unassigned'
        ? 'Not stocked'
        : 'Invalid quantity · check the source',
  );
}
export function AvailabilityChanges({ current }: { current: Selection | null }) {
  const [saved, setSaved] = useState<Selection | null>(null);
  const [limit, setLimit] = useState('1');
  const [filter, setFilter] = useState('low');
  const result = saved && current ? compareAvailability(saved, current, limit) : null;
  const shown = result?.lines?.filter((r) => r.kind === filter);
  if (!saved && !current) return null;
  return (
    <div
      role="region"
      className="my-3 space-y-2 rounded-lg bg-slate-50 p-3 [overflow-wrap:anywhere]"
      aria-label={t('Availability changes')}
    >
      <h3 className="font-semibold">{t('Availability changes')}</h3>
      <p>
        {t(
          'Keep all selected locations here, then check a later Available file for the same locations. Reload or reset clears the comparison.',
        )}
      </p>
      {saved ? (
        <>
          <p>
            {saved.date}
            {current && ' → ' + current.date} · {saved.places.join(', ')}
          </p>
          <button
            type="button"
            className="underline"
            onClick={() => {
              setSaved(null);
              setLimit('1');
              setFilter('low');
            }}
          >
            {t('Forget comparison')}
          </button>
        </>
      ) : (
        <button type="button" className="underline" onClick={() => setSaved(current)}>
          {t('Keep for comparison')}
        </button>
      )}
      {result &&
        (result.error === 'scope' || result.error === 'date' ? (
          <p role="status">
            {t(
              result.error === 'scope'
                ? 'Select exactly the same locations for both dates.'
                : 'Check a later snapshot date.',
            )}
          </p>
        ) : (
          <>
            <label className="block">
              {t('Low limit per location')}
              <input
                inputMode="numeric"
                className="block w-full rounded border p-2 text-base"
                value={limit}
                onChange={(e) => setLimit(e.target.value)}
                aria-invalid={!!result.error}
              />
            </label>
            {result.error ? (
              <p role="alert">{t('Use whole units from 0 to 9007199254740991.')}</p>
            ) : (
              <>
                <p>
                  {t(
                    'Check transfers for new lows. Confirm availability before promoting an item. Two snapshots cannot show when or why a count changed.',
                  )}
                </p>
                <label>
                  {t('Show changes')}
                  <select
                    className="block max-w-full border p-2"
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                  >
                    {Object.entries(labels).map(([key, name]) => (
                      <option key={key} value={key}>
                        {t(name)} · {result.lines!.filter((l) => l.kind === key).length}
                      </option>
                    ))}
                  </select>
                </label>
                <div aria-live="polite">
                  {!shown?.length ? (
                    <p>{t('No matching cells in this selection.')}</p>
                  ) : (
                    <ul>
                      {shown.map((l) => (
                        <li className="mt-2 border-t pt-2" key={l.sku + '-' + l.place}>
                          <strong>
                            {l.sku} · {l.place}
                          </strong>
                          <p>
                            {value(l.old)} → {value(l.now)}
                          </p>
                          <p>
                            CSV {t('Line')} {l.fromLine ?? '—'} → {l.toLine ?? '—'}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </>
            )}
          </>
        ))}
    </div>
  );
}
