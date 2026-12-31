import { useState, useId, useMemo } from 'react';
import { t, message } from '../i18n';
import { checkBasket, listedSkus, type Requests } from './basket';
import { requestedUnits } from './pickup';
import type { SnapshotFile } from './inventorySnapshot';

type Props = {
  file: SnapshotFile;
  date: string;
  requests: Requests;
  setRequests: (value: Requests) => void;
};
export function PickupBasket({ file, date, requests, setRequests }: Props) {
  const skus = useMemo(() => listedSkus(file), [file]);
  const [open, setOpen] = useState(false);
  const description = useId();
  if (skus.length < 2) return null;
  const result = open ? checkBasket(file, date, requests) : null;
  const matches = result?.kind === 'checked' ? result.sites.filter((site) => site.covered) : [];
  return (
    <details
      className="break-words rounded-lg border p-3 text-sm"
      onToggle={(e) => setOpen(e.currentTarget.open)}
    >
      <summary className="cursor-pointer font-semibold text-blue-800">
        {t('Check items together')}
      </summary>
      {result && (
        <>
          <p className="mt-2">
            {t('Count date entered for this file')} · {date}
          </p>
          <p>
            {t(
              'Enter quantities for at least two SKUs. Leave other items blank. Edits also update the individual checks.',
            )}
          </p>
          <div className="my-2 grid grid-cols-2 gap-2">
            {skus.map((sku) => (
              <label className="min-w-0 font-medium" key={sku}>
                {sku}
                <span className="sr-only"> · {t('Requested units')}</span>
                <input
                  inputMode="numeric"
                  value={requests[sku] ?? ''}
                  aria-invalid={requestedUnits(requests[sku] ?? '') === 'invalid'}
                  aria-describedby={description}
                  onChange={(e) => setRequests({ ...requests, [sku]: e.target.value })}
                  className="block w-full rounded border border-slate-400 p-2 text-base"
                />
              </label>
            ))}
          </div>
          <button type="button" className="underline" onClick={() => setRequests({})}>
            {t('Clear requested quantities')}
          </button>
          <div id={description} aria-live="polite" className="mt-2 font-medium">
            {result.kind === 'invalid'
              ? t('Enter a positive whole number up to 9007199254740991.')
              : result.kind === 'checked' &&
                (matches.length ? (
                  <>
                    <p>
                      {t('Locations with enough reported units')} ·{' '}
                      {matches
                        .slice(0, 3)
                        .map((s) => s.location)
                        .join(' / ')}
                      {matches.length > 3 ? ' +' + (matches.length - 3) : ''}
                    </p>
                    <p>{t('Confirm current stock and pickup eligibility with the location.')}</p>
                  </>
                ) : result.sites.some((site) => site.uncertain && !site.short) ? (
                  t('No confirmed match. Check incomplete or inconsistent counts.')
                ) : (
                  t('No location reports enough for all items.')
                ))}
          </div>
          {result.kind === 'checked' && (
            <ul className="mt-2 space-y-2" aria-label={t('Review locations and shortfalls')}>
              {result.sites.map((site) => (
                <li key={site.location} className="rounded bg-slate-50 p-2">
                  <strong>{site.location}</strong>
                  {site.covered && <p>{t('All requested quantities covered')}</p>}
                  {site.lines.map(({ sku, units, row, gap }) => (
                    <div className="mt-1 border-t pt-1" key={sku}>
                      <p>
                        {sku} · {t('Requested units')} {units}
                      </p>
                      {row.kind === 'count' ? (
                        <>
                          <p>
                            {t('Available to sell')} {row.counts.available} · CSV {t('Line')}{' '}
                            {row.counts.line}
                          </p>
                          {gap === null ? (
                            <p className="text-amber-900">{t('Verify counts first')}</p>
                          ) : (
                            gap > 0 && (
                              <p className="font-semibold text-amber-900">
                                {message('Short by {gap}', { gap })}
                              </p>
                            )
                          )}
                        </>
                      ) : (
                        <p className="text-amber-900">
                          {row.kind === 'missing'
                            ? t('No row for this SKU. Check the export scope.')
                            : row.error.render()}
                        </p>
                      )}
                    </div>
                  ))}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </details>
  );
}
