import { AvailabilityChanges } from './AvailabilityChanges';
import { useImperativeHandle, type Ref, useRef, useState } from 'react';
import { t, errorText } from '../i18n';
import { checkUpload } from './importLimits';
import { readInventoryCsv } from './inventorySnapshot';
import { availableFile, checkAvailable, type AvailableFile } from './available';
import sample from '../../../sample-data/shopify/inventory-available.csv?raw';

import type { WeeklyPreview } from './weeklyCsv';
export function AvailablePreview({ handoff }: { handoff: Ref<(csv: WeeklyPreview) => void> }) {
  const panel = useRef<HTMLDetailsElement>(null);
  const [source, setSource] = useState<AvailableFile | null>(null);
  const [filter, setFilter] = useState<'all' | 'unassigned' | 'problem'>('all');
  const [places, setPlaces] = useState<string[]>([]);
  const [date, setDate] = useState('');
  const [error, setError] = useState<unknown>(null);
  const [result, setResult] = useState<ReturnType<typeof checkAvailable> | null>(null);
  const attempts = useRef<number[]>([]),
    request = useRef(0);
  function clear() {
    setFilter('all');
    setResult(null);
    setError(null);
  }
  useImperativeHandle(handoff, () => (csv) => {
    request.current++;
    clear();
    setSource(null);
    setPlaces([]);
    setDate('');
    try {
      setSource(availableFile(csv));
    } catch (e) {
      setError(e);
    }
    if (panel.current) {
      panel.current.open = true;
      panel.current.querySelector('summary')?.focus();
    }
  });
  async function load(file: File) {
    const id = ++request.current;
    clear();
    setSource(null);
    setPlaces([]);
    setDate('');
    try {
      attempts.current = checkUpload(file, attempts.current);
      const data = availableFile(await readInventoryCsv(file));
      if (id === request.current) setSource(data);
    } catch (e) {
      if (id === request.current) setError(e);
    }
  }
  function preview() {
    if (!source) return;
    clear();
    try {
      setResult(checkAvailable(source, places, date));
    } catch (e) {
      setError(e);
    }
  }
  const visible = (result ?? []).flatMap((row) => {
    const sites = row.sites.filter(
      (site) =>
        filter === 'all' ||
        (filter === 'unassigned'
          ? site.kind === 'unassigned'
          : site.kind === 'missing' || site.kind === 'invalid' || site.kind === 'negative'),
    );
    return sites.length ? [{ ...row, sites }] : [];
  });
  return (
    <details ref={panel} className="rounded-xl border bg-white p-4 text-sm">
      <summary className="cursor-pointer text-base font-semibold">
        {t('Available by location')}
      </summary>
      <p className="my-3">
        {t(
          'Select only location columns in a synthetic Available export. Use sample SKUs and names such as Demo North. No on-hand or incoming quantities are supplied.',
        )}
      </p>
      <button
        type="button"
        className="mb-3 underline"
        onClick={() => void load(new File([sample], 'sample.csv', { type: 'text/csv' }))}
      >
        {t('Use sample available quantities')}
      </button>
      <label className="block">
        {t('Choose a synthetic Available CSV')}
        <input
          type="file"
          accept=".csv"
          className="block min-w-0 max-w-full"
          onChange={(e) => {
            const file = e.currentTarget.files?.[0];
            e.currentTarget.value = '';
            if (file) void load(file);
          }}
        />
      </label>
      {source && (
        <>
          <fieldset className="my-3 min-w-0">
            <legend className="font-semibold">{t('Location columns')}</legend>
            {source.locations.map((place) => (
              <label key={place} className="block py-2">
                <input
                  type="checkbox"
                  checked={places.includes(place)}
                  onChange={(e) => {
                    clear();
                    setPlaces(
                      e.currentTarget.checked
                        ? [...places, place]
                        : places.filter((x) => x !== place),
                    );
                  }}
                />{' '}
                {place}
              </label>
            ))}
          </fieldset>
          <label className="block">
            {t('Snapshot date')}{' '}
            <input
              type="date"
              className="max-w-full"
              value={date}
              onChange={(e) => {
                clear();
                setDate(e.currentTarget.value);
              }}
            />
          </label>
          <button
            className="my-3 rounded bg-slate-900 p-2 text-white disabled:opacity-50"
            type="button"
            disabled={!date || !places.length}
            onClick={preview}
          >
            {t('Check selected locations')}
          </button>
        </>
      )}
      {error != null && <p role="alert">{errorText(error, 'Unable to read CSV.')}</p>}
      <AvailabilityChanges current={result ? { rows: result, date, places } : null} />
      {result && (
        <div aria-live="polite">
          <p className="font-semibold">
            {t('Selected locations only')} · {date}
          </p>
          <label className="my-3 block">
            {t('Review availability')}
            <select
              className="block max-w-full border p-2"
              value={filter}
              onChange={(e) => setFilter(e.currentTarget.value as typeof filter)}
            >
              <option value="all">{t('All selected cells')}</option>
              <option value="unassigned">{t('Not stocked')}</option>
              <option value="problem">{t('Missing, invalid or negative')}</option>
            </select>
          </label>
          {filter === 'unassigned' && (
            <p>
              {t(
                'Verify the location assignment in the source. Zero is a quantity, not an assignment status.',
              )}
            </p>
          )}
          {filter === 'problem' && (
            <p>
              {t(
                'Check missing or invalid cells and reconcile negative quantities against location records.',
              )}
            </p>
          )}
          {!visible.length && <p>{t('No matching cells in this selection.')}</p>}
          {visible.map((row) => (
            <section key={row.sku} className="mt-3 border-t pt-2">
              <h3 className="font-semibold">
                {row.sku} · CSV {t('Line')} {row.line}
              </h3>
              {row.sites.map((s) => (
                <p
                  key={s.site}
                  className={s.kind === 'positive' ? '' : 'font-medium text-amber-900'}
                >
                  {s.site} ·{' '}
                  {s.value ??
                    (s.kind === 'unassigned'
                      ? t('Not stocked')
                      : s.kind === 'missing'
                        ? t('Check a missing quantity')
                        : t('Invalid quantity · check the source'))}
                </p>
              ))}
              {filter === 'all' && (
                <p>
                  {row.total === null
                    ? t('No total. Check every selected location.')
                    : t('Available to sell') + ' · ' + String(row.total)}
                </p>
              )}
            </section>
          ))}
        </div>
      )}
    </details>
  );
}
