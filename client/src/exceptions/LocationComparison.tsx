import { useState } from 'react';
import { t, message } from '../i18n';
import { compareLocations, locationTotals } from './compareLocations';
import type { SnapshotFile } from './inventorySnapshot';

type Props = { file: SnapshotFile; date: string; location: string; sku: string };
export function LocationComparison({ file, date, location, sku }: Props) {
  const [expanded, setExpanded] = useState(false);
  if (file.locations.length < 2) return null;
  const rows = expanded ? compareLocations(file, date, sku) : [];
  const totals = locationTotals(rows);
  return (
    <details
      className="mt-3 break-words border-t pt-2"
      onToggle={(e) => setExpanded(e.currentTarget.open)}
    >
      <summary className="cursor-pointer font-semibold text-blue-800">
        {t('Compare locations')} · {sku}
      </summary>
      {expanded && (
        <>
          <p>
            {t('Count date entered for this file')} · {date}
          </p>
          {totals ? (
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
          )}
          <ul className="divide-y">
            {rows.map((row) => (
              <li key={row.location} className="py-2">
                <strong>{row.location}</strong>
                {row.location === location && <> · {t('Selected location')}</>}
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
