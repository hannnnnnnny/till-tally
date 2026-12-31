import { requestedUnits, pickupGap, closestCounts } from './pickup';
import { useId, useMemo, useState } from 'react';
import { t, message } from '../i18n';
import { compareLocations, locationTotals } from './compareLocations';
import type { SnapshotFile } from './inventorySnapshot';

function negative(row: ReturnType<typeof compareLocations>[number]) {
  return row.kind === 'count' && (row.counts.available < 0 || row.counts.onHand < 0);
}
type Props = {
  file: SnapshotFile;
  date: string;
  location: string;
  sku: string;
  request: string;
  setRequest: (text: string) => void;
};
export function LocationComparison({ file, date, location, sku, request, setRequest }: Props) {
  const resultId = useId();
  const [expanded, setExpanded] = useState(false);

  const rows = useMemo(() => {
    const rows = expanded ? compareLocations(file, date, sku) : [];
    rows.sort((a, b) => Number(negative(b)) - Number(negative(a)));
    return rows;
  }, [expanded, file, date, sku]);
  const single = file.locations.length === 1;
  const totals = locationTotals(rows);
  const units = requestedUnits(request);
  const gaps = typeof units === 'number' ? rows.map((row) => pickupGap(row, units)) : [];

  const closest = closestCounts(gaps);
  return (
    <details
      className="mt-3 break-words border-t pt-2"
      onToggle={(e) => setExpanded(e.currentTarget.open)}
    >
      <summary className="cursor-pointer font-semibold text-blue-800">
        {single ? t('Check pickup quantity') : t('Compare locations')} · {sku}
      </summary>
      {expanded && (
        <>
          <p>
            {t('Count date entered for this file')} · {date}
          </p>
          {!single &&
            (totals ? (
              <div className="my-2 rounded bg-white p-2">
                <p>
                  {message('Reported totals for {count} locations in this file', {
                    count: rows.length,
                  })}
                </p>
                <strong>
                  {t('On hand (current)')} · {String(totals.onHand)} / {t('Available to sell')} ·{' '}
                  {String(totals.available)}
                </strong>
              </div>
            ) : (
              <p className="text-amber-900">
                {t('No total. Check missing or invalid locations below.')}
              </p>
            ))}
          <label className="mt-3 block font-semibold">
            {t('Pickup quantity at one location')} · {sku}
            <input
              className="block w-full rounded border border-slate-400 bg-white p-2 text-base"
              inputMode="numeric"
              aria-describedby={resultId}
              aria-invalid={units === 'invalid'}
              value={request}
              onChange={(e) => setRequest(e.target.value)}
            />
          </label>
          <div id={resultId} aria-live="polite" className="my-1">
            {units === 'invalid'
              ? t('Enter a positive whole number up to 9007199254740991.')
              : typeof units === 'number' &&
                (gaps.includes(0)
                  ? t('Confirm current stock and pickup eligibility with the location.')
                  : gaps.includes(null)
                    ? t('No confirmed match. Check incomplete or inconsistent counts.')
                    : t('No single location in this file has enough available units.'))}
            {closest && (
              <p className="mt-1 font-medium">
                {closest.gap === 0
                  ? t('Locations with enough reported units')
                  : t('Smallest verified gap') + ' · ' + closest.gap}{' '}
                —{' '}
                {closest.indices
                  .slice(0, 3)
                  .map((i) => rows[i].location)
                  .join(' / ')}
                {closest.indices.length > 3 ? ' +' + (closest.indices.length - 3) : ''}
              </p>
            )}
          </div>
          <ul className="divide-y">
            {rows.map((row, i) => (
              <li key={row.location} className="py-2">
                <strong>{row.location}</strong>
                {row.location === location && <> · {t('Selected location')}</>}
                {typeof units === 'number' && (
                  <p className="font-semibold">
                    {gaps[i] === null
                      ? t('Verify counts first')
                      : gaps[i] === 0
                        ? t('Enough reported available units')
                        : message('Short by {gap}', { gap: gaps[i] ?? '' })}
                  </p>
                )}
                {negative(row) && (
                  <p className="font-semibold text-amber-900">
                    {t(
                      'Negative count. Check this location’s recent movements before relying on the total.',
                    )}
                  </p>
                )}
                {row.kind === 'count' ? (
                  <>
                    <p>
                      {t('On hand (current)')} · {row.counts.onHand} / {t('Available to sell')} ·{' '}
                      {row.counts.available}
                    </p>
                    <p className="text-slate-600">
                      CSV {t('Line')} {row.counts.line}
                    </p>
                  </>
                ) : (
                  <p className="text-amber-900">
                    {row.kind === 'missing'
                      ? t('No row for this SKU. Check the export scope.')
                      : row.error.render()}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </details>
  );
}
