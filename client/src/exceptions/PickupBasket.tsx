import { useState, useId, useMemo } from 'react';
import { t } from '../i18n';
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
                      {matches.map((s) => s.location).join(' / ')}
                    </p>
                    <p>{t('Confirm current stock and pickup eligibility with the location.')}</p>
                  </>
                ) : result.sites.some((site) => site.uncertain && !site.short) ? (
                  t('No confirmed match. Check incomplete or inconsistent counts.')
                ) : (
                  t('No location reports enough for all items.')
                ))}
          </div>
        </>
      )}
    </details>
  );
}
