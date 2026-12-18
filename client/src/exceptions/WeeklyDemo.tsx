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
  readWeek,
  planWeek,
  replaceWeek,
  type Replacement,
  fields,
  type WeeklyRow,
} from './weekly';

const defaultMapping = Object.fromEntries(fields.map((k) => [k, k]));
const samples = ['2026-06-07', '2026-06-14', '2026-06-21'];
const sampleUrl = (day: string) => runtimeConfig.assetUrl('samples/week-' + day + '.csv');
async function seed() {
  const rows: WeeklyRow[] = [];
  for (const day of samples.slice(0, 2)) {
    const result = await fetch(sampleUrl(day));
    if (!result.ok) throw Error('Sample data unavailable. Reload to retry.');
    rows.push(...readWeek(weeklyPreview(await result.text()), defaultMapping));
  }
  return rows;
}
export function WeeklyDemo() {
  const [samplesData, setSamplesData] = useState<WeeklyRow[] | null>(null);
  const [rows, setRows] = useState<WeeklyRow[]>([]);
  const [preview, setPreview] = useState<WeeklyPreview | null>(null);
  const [mapping, setMapping] = useState<ColumnMapping>(defaultMapping);
  const [replacement, setReplacement] = useState<Replacement | null>(null);
  const [notice, setFeedback] = useState<{ text: string; retry: boolean } | null>(null);
  function setNotice(text: string, retry = false) {
    setFeedback(text ? { text, retry } : null);
  }
  function failed(error: unknown) {
    const detail = error instanceof Error ? error.message : 'Unable to read this CSV.';
    setNotice(
      'Not imported. ' +
        detail +
        ' Weekly history is unchanged. Check the mapping or choose the corrected file again.',
      true,
    );
  }
  const feedback = useRef<HTMLParagraphElement>(null);
  const correctionTitle = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (replacement) correctionTitle.current?.focus();
    else if (notice) feedback.current?.focus();
  }, [notice, replacement]);
  const weeklyInput = useRef<HTMLInputElement>(null);
  const inventoryInput = useRef<HTMLInputElement>(null);
  const isStockFile =
    preview &&
    hasSnapshotHeaders(preview.headers) &&
    !fields.every((field) => preview.headers.includes(mapping[field]));
  const attempts = useRef<number[]>([]);
  const [resetCount, setResetCount] = useState(0);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    seed()
      .then((result) => {
        if (active) {
          setSamplesData(result);
          setRows(result);
        }
      })
      .catch(() => {
        if (active) setNotice('Sample data unavailable. Reload to retry.');
      });
    return () => {
      active = false;
    };
  }, []);
  async function previewFile(file: File) {
    setReplacement(null);
    setPreview(null);
    setBusy(true);
    setNotice('');
    try {
      attempts.current = checkUpload(file, attempts.current);
      setPreview(weeklyPreview(await file.text()));
    } catch (e) {
      failed(e);
    } finally {
      setBusy(false);
    }
  }
  function apply() {
    if (!preview) return;
    try {
      const result = planWeek(rows, preview, mapping, samples.slice(0, 2));
      if (result.kind === 'replace') {
        setPreview(null);
        setReplacement(result);
        setNotice('');
        return;
      }
      if (result.kind === 'unchanged') {
        setNotice(
          'Duplicate week ' +
            result.week +
            '. All ' +
            result.incoming.length +
            ' rows match the saved values. Nothing changed.',
        );
        setPreview(null);
        return;
      }
      setRows([...rows, ...result.incoming]);
      setNotice(importReceipt('Imported', result.incoming));
      setPreview(null);
    } catch (e) {
      failed(e);
    }
  }
  return (
    <main className="mx-auto max-w-4xl space-y-6 p-6 text-slate-900">
      <h1 className="text-3xl font-bold">Weekly retail exceptions</h1>
      <p>Compare two sample weeks, then open a product to check the numbers behind its alert.</p>
      {samplesData ? <p>{rows.length} matched weekly rows</p> : <p>Loading sample weeks…</p>}
      {samplesData && <ExceptionQueue rows={rows} />}
      <section className="space-y-3 rounded-xl border bg-white p-5">
        <h2 className="text-xl font-semibold">Import a weekly CSV</h2>
        <p>
          To try another week, download the sample below. Choose that file, keep its suggested
          columns and select <strong>Apply weekly import</strong>. To correct an imported week,
          choose a corrected file with exactly the same SKUs. Review changes before replacing that
          week.
        </p>
        <a className="underline" href={sampleUrl(samples[2])} download>
          Download the next synthetic week
        </a>
        <label className="block">
          Choose a synthetic or sanitized weekly CSV
          <input
            ref={weeklyInput}
            className="block w-full"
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
              This Shopify All states file contains stock counts for a point in time. To compare
              counts, open the inventory preview and choose this file there. For weekly metrics, use
              the next synthetic week linked above as your template.
            </p>
            <button className="underline" onClick={() => inventoryInput.current?.focus()}>
              Open Shopify inventory preview
            </button>
          </div>
        )}
        {preview && !isStockFile && (
          <>
            <p>{preview.rowsTotal} rows available. Confirm the column mapping.</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {fields.map((field) => (
                <label key={field}>
                  {field}{' '}
                  <select
                    className="w-full min-w-0"
                    value={preview.headers.includes(mapping[field]) ? mapping[field] : ''}
                    onChange={(e) => {
                      setNotice('');
                      setMapping({ ...mapping, [field]: e.target.value });
                    }}
                  >
                    <option value="">Choose column</option>
                    {preview.headers.map((h, i) => (
                      <option key={i}>{h}</option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
            <button className="rounded bg-slate-900 p-2 text-white" onClick={apply}>
              Apply weekly import
            </button>
          </>
        )}
        {replacement && (
          <section
            aria-label="Review weekly correction"
            className="space-y-2 rounded border p-3 text-sm"
          >
            <h3 ref={correctionTitle} tabIndex={-1} className="font-semibold focus:outline-2">
              Replace {replacement.incoming.length} rows for {replacement.week}?
            </h3>
            <p>
              No changes yet. Only this week will be replaced. Check the saved and incoming values.
            </p>
            <ul className="space-y-1">
              {replacement.changes.map((change) => (
                <li key={change.sku + change.key}>
                  {change.sku} · {change.key} · saved line {change.savedLine} (
                  {change.before ?? 'Unavailable'}) → incoming line {change.line} (
                  {change.after ?? 'Unavailable'})
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                className="rounded border p-2"
                onClick={() => {
                  setReplacement(null);
                  setNotice('Correction cancelled. Weekly history is unchanged.');
                }}
              >
                Cancel correction
              </button>
              <button
                type="button"
                className="rounded bg-slate-900 p-2 text-white"
                onClick={() => {
                  setRows(replaceWeek(rows, replacement));
                  setNotice(importReceipt('Replaced', replacement.incoming));
                  setReplacement(null);
                }}
              >
                Confirm replacement for {replacement.week}
              </button>
            </div>
          </section>
        )}
        {notice && (
          <p
            role="status"
            ref={feedback}
            tabIndex={-1}
            className="rounded border p-3 text-sm focus:outline-2"
          >
            {notice.text}
          </p>
        )}
        {notice?.retry && (
          <button type="button" className="underline" onClick={() => weeklyInput.current?.focus()}>
            Return to weekly file chooser
          </button>
        )}
      </section>
      <InventorySnapshotPreview key={resetCount} inputRef={inventoryInput} />
      <p>
        Reset demo restores the two sample weeks and clears your imports. Reloading does the same.
      </p>
      <button
        className="underline"
        disabled={!samplesData || busy}
        onClick={() => {
          if (samplesData) setRows(samplesData);
          setResetCount((count) => count + 1);
          setReplacement(null);
          setMapping(defaultMapping);
          setPreview(null);
          setNotice('Restored both sample weeks.');
        }}
      >
        Reset demo
      </button>
    </main>
  );
}
