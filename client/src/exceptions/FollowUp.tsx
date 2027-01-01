import { useState, useRef } from 'react';
import { t, errorText } from '../i18n';
import { readSnapshot, type SnapshotFile } from './inventorySnapshot';
import { checkUpload } from './importLimits';
import { followUp } from './plans';
import type { PlanProps } from './PlanView';

const labels = {
  missing: 'Missing follow-up row',
  match: 'Matches target',
  unchanged: 'Still at original count',
  other: 'Different from both counts',
};

export function FollowUp({ file, location, date }: PlanProps) {
  const [issues, setIssues] = useState(false);
  const [later, setLater] = useState<SnapshotFile | null>(null);
  const [day, setDay] = useState('');
  const [error, setError] = useState<unknown>(null);
  const [result, setResult] = useState<ReturnType<typeof followUp> | null>(null);
  const request = useRef(0),
    attempts = useRef<number[]>([]);
  async function load(input: File) {
    const id = ++request.current;
    setResult(null);
    setLater(null);
    setDay('');
    setError(null);
    try {
      attempts.current = checkUpload(input, attempts.current);
      const next = await readSnapshot(input);
      if (id === request.current) setLater(next);
    } catch (e) {
      if (id === request.current) setError(e);
    }
  }
  function compare() {
    if (!later) return;
    setIssues(false);
    try {
      setResult(followUp(file, location, date, later, day));
      setError(null);
    } catch (e) {
      setResult(null);
      setError(e);
    }
  }
  const unmatched = result?.filter((x) => x.outcome !== 'match') ?? [];
  return (
    <div className="space-y-3 border-t pt-3">
      <p>
        {t(
          'Only valid targets are compared with later recorded on-hand counts. Check export scope and intervening movements. A match cannot prove an import succeeded.',
        )}
      </p>
      <label className="block">
        {t('Choose a later synthetic All states export')}
        <input
          className="block min-w-0 max-w-full"
          type="file"
          accept=".csv"
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (f) void load(f);
          }}
        />
      </label>
      <label className="block">
        {t('Follow-up date')}{' '}
        <input
          className="max-w-full"
          type="date"
          disabled={!later}
          value={day}
          onChange={(e) => {
            setDay(e.target.value);
            setResult(null);
            setError(null);
          }}
        />
      </label>
      <button
        type="button"
        className="rounded bg-slate-900 p-2 text-white disabled:opacity-50"
        disabled={!later || !day}
        onClick={compare}
      >
        {t('Compare recorded counts')}
      </button>
      {error != null && <p role="alert">{errorText(error, 'Unable to preview counts.')}</p>}
      {day === date && <p>{t('Same date. Confirm that the second export was taken later.')}</p>}
      {result && (
        <div aria-live="polite">
          <strong>
            {location} · {day}
          </strong>
          <label className="block py-2">
            <input type="checkbox" checked={issues} onChange={(e) => setIssues(e.target.checked)} />{' '}
            {t('Review unmatched targets')} ({unmatched.length}/{result.length})
          </label>
          {!unmatched.length && <p>{t('All compared targets match the later counts.')}</p>}
          {(issues ? unmatched : result).map((x) => (
            <div key={x.sku} className="border-t py-2">
              <strong>
                {x.sku} · {t(labels[x.outcome])}
              </strong>
              {x.outcome !== 'match' && (
                <p className="font-medium text-amber-900">
                  {x.outcome === 'missing'
                    ? t('Check that the later export includes this location and SKU.')
                    : x.outcome === 'unchanged'
                      ? t('Review the submitted target and any skipped lines before retrying.')
                      : t('Check movements between these two records before retrying.')}
                </p>
              )}
              <p>
                {date} · CSV {t('Line')} {x.line} · {x.original} → {x.target}
              </p>
              {x.observed && (
                <>
                  <p>
                    {day} · CSV {t('Line')} {x.observed.line} · {t('On hand (current)')}{' '}
                    {x.observed.onHand}
                  </p>
                  <p>
                    {t('Recorded minus target')} · {String(x.remaining)}
                  </p>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
