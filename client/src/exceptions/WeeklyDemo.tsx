import { PromotionCheck } from './PromotionCheck';
import { RemovalReview } from './RemovalReview';
import { AvailablePreview } from './AvailablePreview';
import { LanguagePicker } from '../i18n/LanguagePicker';
import { currentLanguage, useLanguage, t, errorText, LocalizedError } from '../i18n';
import { NextSample } from './NextSample';
import { CorrectionImpact, CorrectionProducts } from './CorrectionImpact';
import { WeekSources } from './WeekSources';
import { ChartNoAxesColumn, Upload } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { runtimeConfig } from '../config/runtime';
import type { ColumnMapping } from '../imports/preview';
import { weeklyPreview, type WeeklyPreview } from './weeklyCsv';
import { checkUpload } from './importLimits';
import { hasSnapshotHeaders } from './inventorySnapshot';
import { InventorySnapshotPreview } from './InventorySnapshotPreview';
import { ExceptionQueue } from './ExceptionQueue';
import {
  importReceipt,
  mappingProblem,
  type WeeklyField,
  readWeek,
  validateCurrency,
  inspectWeek,
  replaceWeek,
  type Replacement,
  fields,
  WeeklyFieldError,
  type WeeklyRow,
} from './weekly';

// Keep the original column names and values for mapping and re-import.
const fieldLabels: Record<WeeklyField, string> = {
  sku: 'SKU identifier',
  week_end: 'Week ending',
  shipped: 'Units shipped',
  returned: 'Units returned',
  sales: 'Discounted sales (USD)',
  refunds: 'Refunds (USD)',
  cogs: 'Net COGS (USD)',
  on_hand: 'Measured stock (units)',
  snapshot_date: 'Snapshot date',
  lead_days: 'Supplier lead (days)',
};
const correctionFields = {
  stock: 'on_hand',
  snapshot: 'snapshot_date',
  lead: 'lead_days',
} as const;
function fieldName(field: WeeklyField | keyof typeof correctionFields) {
  if (currentLanguage() === 'en' || field === 'sku') return field;
  const key =
    field === 'stock' || field === 'snapshot' || field === 'lead' ? correctionFields[field] : field;
  return t(fieldLabels[key]) + ' (' + field + ')';
}
const defaultMapping = Object.fromEntries(fields.map((k) => [k, k]));
const samples = ['2026-06-07', '2026-06-14', '2026-06-21'];
const sampleUrl = (day: string) => runtimeConfig.assetUrl('samples/week-' + day + '.csv');
async function seed(signal: AbortSignal) {
  const rows: WeeklyRow[] = [];
  for (const day of samples.slice(0, 2)) {
    const result = await fetch(sampleUrl(day), { signal, cache: 'no-store' });
    if (!result.ok) throw new LocalizedError(() => t('Sample data unavailable.'));
    const week = readWeek(weeklyPreview(await result.text()), defaultMapping);
    rows.push(...week.map((row) => ({ ...row, source: 'Starting sample' as const })));
  }
  return rows;
}
export function WeeklyDemo() {
  useLanguage();
  const [seedAttempt, retrySeed] = useState(0);
  const [seedFailed, setSeedFailed] = useState(false);
  const main = useRef<HTMLElement>(null);
  const [samplesData, setSamplesData] = useState<WeeklyRow[] | null>(null);
  const [reviewWeek, setReviewWeek] = useState('');
  const [rows, setRows] = useState<WeeklyRow[]>([]);
  const [preview, setPreview] = useState<WeeklyPreview | null>(null);
  const [mapping, setMapping] = useState<ColumnMapping>(defaultMapping);
  const [replacement, setReplacement] = useState<Replacement | null>(null);
  const [notice, setFeedback] = useState<{
    text: () => string;
    retry: boolean;
    field?: WeeklyField;
  } | null>(null);
  function setNotice(text: (() => string) | null, retry = false, field?: WeeklyField) {
    setFeedback(text ? { text, retry, field } : null);
  }
  function failed(error: unknown) {
    setNotice(
      () =>
        t('Not imported. ') +
        errorText(error, 'Unable to read this CSV.') +
        t(' Weekly history is unchanged. Choose the corrected file again.'),
      true,
      error instanceof WeeklyFieldError ? error.field : undefined,
    );
  }
  const feedback = useRef<HTMLParagraphElement>(null);
  const correctionTitle = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (replacement) correctionTitle.current?.focus();
    else if (notice) feedback.current?.focus();
  }, [notice, replacement]);
  const weeklyInput = useRef<HTMLInputElement>(null);
  const availableHandoff = useRef<((csv: WeeklyPreview) => void) | null>(null);
  const inventoryHandoff = useRef<((csv: WeeklyPreview) => void) | null>(null);
  const isStockFile =
    preview &&
    hasSnapshotHeaders(preview.headers) &&
    !fields.every((field) => preview.headers.includes(mapping[field]));
  const problem = preview && !isStockFile ? mappingProblem(preview.headers, mapping) : null;
  const inspection =
    preview && !isStockFile && !problem
      ? inspectWeek(rows, preview, mapping, samples.slice(0, 2))
      : null;
  const selects = useRef<Partial<Record<WeeklyField, HTMLSelectElement | null>>>({});
  const attempts = useRef<number[]>([]);
  const dates = [...new Set(rows.map((row) => row.week))].sort().reverse();
  const [resetCount, setResetCount] = useState(0);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const request = new AbortController();
    seed(request.signal)
      .then((result) => {
        if (request.signal.aborted) return;
        setSamplesData(result);
        setRows(result);
      })
      .catch(() => {
        if (!request.signal.aborted) setSeedFailed(true);
      });
    return () => request.abort();
  }, [seedAttempt]);
  useEffect(() => {
    if (seedAttempt && samplesData) main.current?.focus();
  }, [seedAttempt, samplesData]);
  async function previewFile(file: File) {
    setReplacement(null);
    setPreview(null);
    setBusy(true);
    setNotice(null);
    try {
      attempts.current = checkUpload(file, attempts.current);
      const bytes = await file.arrayBuffer();
      let text: string;
      try {
        text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
      } catch {
        throw new LocalizedError(() => t('Invalid text encoding. Export the weekly CSV as UTF-8.'));
      }
      const next = weeklyPreview(text);
      if (!hasSnapshotHeaders(next.headers)) validateCurrency(next);
      setPreview(next);
    } catch (e) {
      failed(e);
    } finally {
      setBusy(false);
    }
  }
  function apply() {
    if (!samplesData || busy || !inspection) return;
    try {
      if (!inspection.plan) throw inspection.error;
      const result = inspection.plan;
      if (result.kind === 'replace') {
        setPreview(null);
        setReplacement(result);
        setNotice(null);
        return;
      }
      if (result.kind === 'unchanged') {
        setNotice(
          () =>
            t('Duplicate week ') +
            result.week +
            t('. All ') +
            result.incoming.length +
            t(' rows match the saved values. Nothing changed.'),
        );
        setPreview(null);
        return;
      }
      setReviewWeek('');
      setRows([...rows, ...result.incoming]);
      setNotice(() => importReceipt('Imported', result.incoming));
      setPreview(null);
    } catch (e) {
      failed(e);
    }
  }
  return (
    <div className="weekly-demo min-h-screen bg-[#f5f7fb] text-slate-900 [overflow-wrap:anywhere]">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-8">
          <div className="flex flex-wrap items-center gap-2">
            <ChartNoAxesColumn
              aria-hidden="true"
              strokeWidth={3}
              className="hidden sm:block size-8 rounded-lg bg-blue-700 p-1 text-white"
            />
            <span className="text-lg sm:text-xl font-bold tracking-tight">TillTally</span>
            <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">
              {t('Demo')}
            </span>
          </div>
          {samplesData && (
            <select
              aria-label={t('Review week ending')}
              className="ml-auto max-w-full rounded-lg border border-slate-300 bg-white px-1 py-2 text-xs font-semibold text-blue-800 sm:px-3 sm:text-sm"
              value={reviewWeek || dates[0]}
              onChange={(event) => setReviewWeek(event.target.value)}
            >
              {dates.map((date, i) => (
                <option key={date} value={date}>
                  {i === 0 ? t('Latest') : t('View')} · {date}
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            aria-label={t('Import CSV')}
            disabled={!samplesData || busy}
            className="inline-flex items-center gap-1 sm:gap-2 rounded-lg bg-blue-700 px-2 sm:px-3 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
            onClick={() => weeklyInput.current?.focus()}
          >
            <Upload size={16} aria-hidden="true" />
            <span>
              <span className="hidden sm:inline">{t('Import')} </span>CSV
            </span>
          </button>
        </div>
        <details className="mx-auto max-w-5xl px-4 pb-2 sm:px-8">
          <summary className="cursor-pointer py-2 text-sm font-semibold text-blue-700">
            {t('Settings')}
          </summary>
          <LanguagePicker />
        </details>
      </header>
      <main
        tabIndex={-1}
        ref={main}
        className="mx-auto max-w-5xl space-y-6 px-4 py-5 sm:px-8 sm:py-8"
      >
        {samplesData ? (
          <ExceptionQueue
            key={'queue-' + resetCount}
            rows={reviewWeek ? rows.filter((row) => row.week <= reviewWeek) : rows}
            latestWeek={dates[0]}
          />
        ) : (
          <div className="space-y-2 rounded-xl border bg-white p-4">
            <p role="status">
              {seedFailed
                ? t('Sample weeks unavailable. Nothing loaded.')
                : t('Loading sample weeks…')}
            </p>
            {(seedFailed || seedAttempt > 0) && (
              <button
                type="button"
                disabled={!seedFailed}
                className="rounded bg-blue-700 px-3 py-2 text-white disabled:opacity-50"
                onClick={() => {
                  setSeedFailed(false);
                  retrySeed((n) => n + 1);
                }}
              >
                {t('Retry sample weeks')}
              </button>
            )}
          </div>
        )}
        <PromotionCheck key={'promo-' + resetCount} />
        <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 text-sm sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-1">
            <h2 className="text-xl font-semibold">{t('Import a weekly CSV')}</h2>
            {samplesData && (
              <p className="text-slate-600">
                {rows.length} {t('matched weekly rows')}
              </p>
            )}
          </div>
          <p className="text-slate-600">
            {t(
              'Synthetic demo · USD amounts and UTC weeks only. Use the samples. Reload clears imports.',
            )}
          </p>
          {samplesData && <WeekSources rows={rows} />}
          <details>
            <summary className="cursor-pointer font-semibold text-blue-700">
              {t('How to import or correct a week')}
            </summary>
            <p className="mt-2">
              {t(
                'Only a column named currency is checked for USD. Other metadata is not verified. No exchange rates or time zone conversion. To try a bundled week, download its CSV when offered. Choose that file, keep its suggested columns and select',
              )}{' '}
              <strong>{t('Apply weekly import')}</strong>
              {t(
                '. To correct an imported week, choose a corrected file with exactly the same SKUs. Review changes before replacing that week.',
              )}
            </p>
          </details>
          {samplesData && (
            <NextSample
              rows={rows}
              startingDates={samples.slice(0, 2)}
              june21={sampleUrl(samples[2])}
            />
          )}
          <label className="block">
            {t('Choose a synthetic or sanitized weekly CSV')}
            <input
              ref={weeklyInput}
              className="mt-1 block w-full min-w-0 rounded-lg border border-slate-300 p-2"
              type="file"
              accept=".csv"
              disabled={busy || !samplesData}
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (file) void previewFile(file);
              }}
            />
          </label>
          {isStockFile && (
            <div className="space-y-2 rounded-md border p-3">
              <p role="status">
                {t(
                  'This Shopify All states file contains stock counts for a point in time. Open this file in the inventory preview to replace the previous preview. For weekly metrics, use',
                )}{' '}
                <a className="underline" href={sampleUrl(samples[2])} download>
                  {t('the synthetic weekly template')}
                </a>
                .
              </p>
              <button
                className="underline"
                onClick={() => {
                  if (preview && inventoryHandoff.current) {
                    inventoryHandoff.current(preview);
                    setPreview(null);
                  }
                }}
              >
                {t('Open Shopify inventory preview')}
              </button>
            </div>
          )}
          {samplesData && preview && !isStockFile && (
            <>
              {inspection && !notice && (
                <p
                  id="weekly-inspection"
                  aria-live="polite"
                  className={
                    'whitespace-pre-line rounded-lg p-3 font-medium ' +
                    (inspection.plan ? 'bg-blue-50 text-blue-950' : 'bg-amber-50 text-amber-950')
                  }
                >
                  {inspection.description}
                </p>
              )}
              {problem && (
                <div className="rounded-lg bg-amber-50 p-3 text-amber-950">
                  <p role="status" id="mapping-problem">
                    {problem.message}
                  </p>
                  {problem.field ? (
                    <button
                      type="button"
                      className="py-1 font-semibold underline"
                      onClick={() => problem.field && selects.current[problem.field]?.focus()}
                    >
                      {t('Review')} {fieldName(problem.field)} {t('mapping')}
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="py-1 underline"
                      onClick={() => weeklyInput.current?.focus()}
                    >
                      {t('Choose a different file')}
                    </button>
                  )}
                </div>
              )}
              <div className="grid gap-2 sm:grid-cols-2">
                {fields.map((field) => (
                  <label key={field}>
                    {fieldName(field)}{' '}
                    <select
                      ref={(node) => {
                        selects.current[field] = node;
                      }}
                      aria-invalid={(problem?.field ?? notice?.field) === field}
                      aria-describedby={
                        problem?.field === field
                          ? 'mapping-problem'
                          : notice?.field === field
                            ? 'weekly-feedback'
                            : undefined
                      }
                      className="w-full min-w-0 rounded border p-2"
                      value={preview.headers.includes(mapping[field]) ? mapping[field] : ''}
                      onChange={(e) => {
                        setNotice(null);
                        setMapping({ ...mapping, [field]: e.target.value });
                      }}
                    >
                      <option value="">{t('Choose column')}</option>
                      {preview.headers.map((h, i) => (
                        <option key={i}>{h}</option>
                      ))}
                    </select>
                    {mapping[field]?.length > 20 && preview.headers.includes(mapping[field]) && (
                      <span aria-hidden="true" className="block text-xs text-slate-600">
                        {mapping[field]}
                      </span>
                    )}
                  </label>
                ))}
              </div>
              <button
                aria-describedby={inspection && !notice ? 'weekly-inspection' : undefined}
                disabled={busy || !inspection}
                className="rounded bg-slate-900 p-2 text-white disabled:opacity-50"
                onClick={apply}
              >
                {t('Apply weekly import')}
              </button>
            </>
          )}
          {replacement && (
            <section
              aria-label={t('Review weekly correction')}
              className="space-y-2 rounded border p-3 text-sm"
            >
              <h3 ref={correctionTitle} tabIndex={-1} className="font-semibold focus:outline-2">
                {t('Replace')} {replacement.incoming.length} {t('rows for')} {replacement.week}?
              </h3>

              <CorrectionImpact rows={rows} plan={replacement} />

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  className="rounded border p-2"
                  onClick={() => {
                    setReplacement(null);
                    setNotice(() => t('Correction cancelled. Weekly history is unchanged.'));
                  }}
                >
                  {t('Cancel correction')}
                </button>
                <button
                  type="button"
                  className="rounded bg-slate-900 p-2 text-white"
                  onClick={() => {
                    setReviewWeek('');
                    setRows(
                      replaceWeek(rows, {
                        ...replacement,
                        incoming: replacement.incoming.map((row) => ({
                          ...row,
                          source: 'Session correction' as const,
                        })),
                      }),
                    );
                    setNotice(() => importReceipt('Replaced', replacement.incoming));
                    setReplacement(null);
                  }}
                >
                  {t('Confirm replacement for')} {replacement.week}
                </button>
              </div>
              <CorrectionProducts rows={rows} plan={replacement} />
              <details>
                <summary className="cursor-pointer py-2 font-semibold text-blue-700">
                  {t('Review changed fields (')}
                  {replacement.changes.length})
                </summary>
                <ul className="space-y-1">
                  {replacement.changes.map((change) => (
                    <li key={change.sku + change.key}>
                      {change.sku} · {fieldName(change.key)} {t('· saved line')} {change.savedLine}{' '}
                      ({change.before ?? t('Unavailable')}
                      {t(') → incoming line')} {change.line} ({change.after ?? t('Unavailable')})
                    </li>
                  ))}
                </ul>
              </details>
            </section>
          )}
          {notice && (
            <p
              role="status"
              id="weekly-feedback"
              ref={feedback}
              tabIndex={-1}
              className="whitespace-pre-line rounded border p-3 text-sm focus:outline-2"
            >
              {notice.text()}
            </p>
          )}
          {notice?.field && (
            <button
              type="button"
              className="mr-4 font-semibold text-blue-700 underline"
              onClick={() => notice.field && selects.current[notice.field]?.focus()}
            >
              {t('Review')} {fieldName(notice.field)} {t('mapping')}
            </button>
          )}
          {notice?.retry && (
            <button
              type="button"
              className="underline"
              onClick={() => weeklyInput.current?.focus()}
            >
              {t('Return to weekly file chooser')}
            </button>
          )}
        </section>
        <InventorySnapshotPreview
          openAvailable={(csv) => availableHandoff.current?.(csv)}
          key={resetCount}
          handoff={inventoryHandoff}
        />
        <AvailablePreview handoff={availableHandoff} key={'available-' + resetCount} />
        {dates[0] && <RemovalReview key={'removals-' + resetCount} week={reviewWeek || dates[0]} />}
        <footer className="flex flex-wrap-reverse items-center justify-between gap-2 text-sm text-slate-600">
          <p>
            {t(
              'Reset demo restores the two sample weeks and clears your imports. Reloading does the same.',
            )}
          </p>
          <button
            className="underline"
            disabled={!samplesData || busy}
            onClick={() => {
              setReviewWeek('');
              if (samplesData) setRows(samplesData);
              setResetCount((count) => count + 1);
              setReplacement(null);
              setMapping(defaultMapping);
              setPreview(null);
              setNotice(() => t('Restored both sample weeks.'));
            }}
          >
            {t('Reset demo')}
          </button>
        </footer>
      </main>
    </div>
  );
}
