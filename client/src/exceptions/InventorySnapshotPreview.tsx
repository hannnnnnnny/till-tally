import { TransferCheck } from './TransferCheck';
import { PlanView } from './PlanView';
import { hasAvailableColumns } from './available';
import { PhysicalTake } from './PhysicalTake';
import { StockChecks } from './StockChecks';
import { t, errorText } from '../i18n';
import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react';
import sample from '../../../sample-data/shopify/inventory-all-states.csv?raw';
import { checkUpload } from './importLimits';
import type { WeeklyPreview } from './weeklyCsv';
import {
  snapshotFromCsv,
  readInventoryCsv,
  selectSnapshot,
  type SnapshotFile,
} from './inventorySnapshot';

export function InventorySnapshotPreview({
  handoff,
  openAvailable,
}: {
  openAvailable: (csv: WeeklyPreview) => void;
  handoff: Ref<(csv: WeeklyPreview) => void>;
}) {
  const [alternative, setAlternative] = useState<WeeklyPreview | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const locationRef = useRef<HTMLSelectElement>(null);
  const focusHandoff = useRef(false);
  const [file, setFile] = useState<SnapshotFile | null>(null);
  const [location, setLocation] = useState('');
  const [date, setDate] = useState('');
  const [error, setError] = useState<null | { cause: unknown; fallback: string }>(null);
  const [rows, setRows] = useState<ReturnType<typeof selectSnapshot> | null>(null);
  const request = useRef(0),
    attempts = useRef<number[]>([]);
  function clearPreview() {
    request.current++;
    focusHandoff.current = false;
    setAlternative(null);
    setRows(null);
    setFile(null);
    setLocation('');
    setDate('');
    setError(null);
  }
  useImperativeHandle(handoff, () => (csv: WeeklyPreview) => {
    clearPreview();
    focusHandoff.current = true;
    try {
      setFile(snapshotFromCsv(csv));
    } catch (cause) {
      setError({ cause, fallback: 'Unable to read CSV.' });
    }
  });
  useEffect(() => {
    if (!focusHandoff.current) return;
    focusHandoff.current = false;
    (locationRef.current ?? inputRef.current)?.focus();
  }, [file, error]);
  async function load(input: File) {
    clearPreview();
    const id = request.current;
    try {
      attempts.current = checkUpload(input, attempts.current);
      const csv = await readInventoryCsv(input);
      if (id !== request.current) return;
      if (hasAvailableColumns(csv.headers)) setAlternative(csv);
      const data = snapshotFromCsv(csv);
      if (id === request.current) setFile(data);
    } catch (e) {
      if (id === request.current) setError({ cause: e, fallback: 'Unable to read CSV.' });
    }
  }
  function preview() {
    if (!file) return;
    try {
      setRows(selectSnapshot(file, location, date));
      setError(null);
    } catch (e) {
      setRows(null);
      setError({ cause: e, fallback: 'Unable to preview counts.' });
    }
  }
  return (
    <section
      aria-label={t('Shopify inventory preview')}
      className="space-y-3 rounded-xl border bg-white p-5"
    >
      <h2 className="text-xl font-semibold">{t('Shopify inventory preview')}</h2>
      <p>
        {t(
          'Compare counted stock with units available to sell at one location. Use the sample or choose a synthetic Shopify All states CSV. This preview stays in this tab.',
        )}
      </p>
      <button
        className="underline"
        onClick={() => void load(new File([sample], 'sample.csv', { type: 'text/csv' }))}
      >
        {t('Use sample inventory')}
      </button>
      <label className="block">
        {t('Synthetic All states CSV')}
        <input
          className="block min-w-0 max-w-full"
          ref={inputRef}
          type="file"
          accept=".csv"
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (f) void load(f);
          }}
        />
      </label>
      {file && (
        <>
          <label className="block">
            {t('Inventory location')}{' '}
            <select
              ref={locationRef}
              className="min-w-0 max-w-full"
              value={location}
              onChange={(e) => {
                setLocation(e.target.value);
                setRows(null);
                setError(null);
              }}
            >
              <option value="">{t('Choose a location')}</option>
              {file.locations.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            {t('Stock-count date')}{' '}
            <input
              className="min-w-0 max-w-full"
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setRows(null);
                setError(null);
              }}
            />
          </label>
          <button
            className="rounded bg-slate-900 p-2 text-white disabled:opacity-50"
            disabled={!location || !date}
            onClick={preview}
          >
            {t('Preview counts')}
          </button>
        </>
      )}
      {error && <p role="alert">{errorText(error.cause, error.fallback)}</p>}
      {alternative && (
        <button
          type="button"
          className="underline"
          onClick={() => {
            openAvailable(alternative);
            setAlternative(null);
            setError(null);
          }}
        >
          {t('Open this file in Available by location')}
        </button>
      )}
      {rows && file && (
        <>
          <table className="w-full table-fixed break-words text-left">
            <caption className="text-left font-semibold">
              {location} · {date}
            </caption>
            <thead>
              <tr>
                <th>SKU</th>
                <th>{t('On hand (current)')}</th>
                <th>{t('Available to sell')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.sku}>
                  <th scope="row">{r.sku}</th>
                  <td>{r.onHand}</td>
                  <td>{r.available}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <StockChecks rows={rows} file={file} location={location} date={date} />
          <TransferCheck file={file} location={location} date={date} />
          <PhysicalTake rows={rows} location={location} date={date} />
          <PlanView file={file} location={location} date={date} />
        </>
      )}
    </section>
  );
}
