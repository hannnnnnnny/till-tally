import { downloadCsv } from './downloadCsv';
import { removalCsv } from './removals';
import { readInventoryText } from './inventorySnapshot';
import { useState, useRef } from 'react';
import { t, errorText } from '../i18n';
import { readRemovals, reviewRemovals, reasons, type Removal } from './removals';
import { checkUpload } from './importLimits';
import { usd } from './briefText';
import sample from '../../../sample-data/weekly-review/removals.csv?raw';

const labels = { damaged: 'Damage', donation: 'Donation', promotion: 'Promotion' };
export function RemovalReview({ week }: { week: string }) {
  const [rows, setRows] = useState<Removal[]>([]);
  const [site, setSite] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState<unknown>(null);
  const attempts = useRef<number[]>([]),
    request = useRef(0);
  async function load(file: File) {
    const id = ++request.current;
    setRows([]);
    setError(null);
    setSite('');
    setReason('');
    try {
      attempts.current = checkUpload(file, attempts.current);
      const data = readRemovals(await readInventoryText(file));
      if (id === request.current) setRows(data);
    } catch (e) {
      if (id === request.current) setError(e);
    }
  }
  const review = reviewRemovals(rows, week, site, reason);
  return (
    <details className="rounded-xl border bg-white p-4 text-sm">
      <summary className="cursor-pointer text-base font-semibold">
        {t('Non-sale removals')} · {review.start} – {week} UTC
      </summary>
      <p className="my-2">
        {t(
          'Use documented decreases in on-hand units only. Exclude stock moved to unavailable, orders and returns. This separate record does not change sales or gross profit.',
        )}
      </p>
      <button
        className="mb-3 underline"
        type="button"
        onClick={() => void load(new File([sample], 'removals.csv', { type: 'text/csv' }))}
      >
        {t('Use removal sample')}
      </button>
      <label className="block">
        {t('Choose a synthetic removal CSV')}
        <input
          type="file"
          accept=".csv"
          className="block min-w-0 max-w-full"
          onChange={(e) => {
            const f = e.currentTarget.files?.[0];
            e.currentTarget.value = '';
            if (f) void load(f);
          }}
        />
      </label>
      {error != null && <p role="alert">{errorText(error, 'Unable to read CSV.')}</p>}
      {rows.length > 0 && (
        <>
          <div className="my-3 flex flex-wrap gap-3">
            <label className="block min-w-0">
              {t('Removal site')}
              <select
                className="block max-w-full border p-2"
                value={site}
                onChange={(e) => setSite(e.target.value)}
              >
                <option value="">{t('All file locations')}</option>
                {[...new Set(rows.map((x) => x.location))].map((x) => (
                  <option key={x} value={x}>
                    {x}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {t('Removal reason')}
              <select
                className="block max-w-full border p-2"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              >
                <option value="">{t('All removal reasons')}</option>
                {reasons.map((x) => (
                  <option key={x} value={x}>
                    {t(labels[x])}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div role="status">
            {review.selected.length ? (
              <>
                <strong>
                  {t('Units removed')} · {String(review.units)} · {t('Recorded cost (USD)')} ·{' '}
                  {usd(review.cost)}
                </strong>
                <p>
                  {t(
                    'Only the selected records are included. Check the event costs before booking any loss.',
                  )}
                </p>
                {review.missing.length > 0 && (
                  <p className="font-semibold text-amber-900">
                    {t('Check the unit cost on the marked lines. Total cost is unavailable.')} · CSV{' '}
                    {t('Line')} {review.missing.map((x) => x.line).join(', ')}
                  </p>
                )}
              </>
            ) : (
              t('No matching records. Check the week, filters and file coverage.')
            )}
          </div>
          {review.selected.length > 0 && (
            <button
              type="button"
              className="my-3 rounded border p-2"
              onClick={() =>
                downloadCsv(removalCsv(review.selected, week), 'removals-' + week + '.csv')
              }
            >
              {t('Download filtered removals')}
            </button>
          )}
          <ul>
            {review.selected.map((x) => (
              <li key={x.ref} className="mt-2 border-t pt-2">
                <b>
                  {x.sku} · {t(labels[x.reason])} · {x.location}
                </b>
                <p>
                  {x.date} · {x.ref} · CSV {t('Line')} {x.line}
                </p>
                <p>
                  {String(x.units)} × {usd(x.unit)} ={' '}
                  {usd(x.unit === null ? null : x.units * x.unit)}
                </p>
              </li>
            ))}
          </ul>
        </>
      )}
    </details>
  );
}
