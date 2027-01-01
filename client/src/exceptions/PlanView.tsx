import { useState } from 'react';
import { FollowUp } from './FollowUp';
import { t } from '../i18n';
import { proposedCounts } from './plans';
import type { SnapshotFile } from './inventorySnapshot';
export type PlanProps = { file: SnapshotFile; location: string; date: string };
export function PlanView({ file, location, date }: PlanProps) {
  const [edited, setEdited] = useState(false);
  if (!file.rows.some((x) => x.target !== undefined)) return null;
  const items = proposedCounts(file, location);
  const changes = items.filter((x) => x.difference !== null && x.difference !== 0n);
  const focus = items.filter((x) => x.invalid || (x.difference !== null && x.difference !== 0n));
  return (
    <details className="rounded-lg border p-3 text-sm">
      <summary className="cursor-pointer font-semibold">
        {t('Proposed on-hand changes')} · {location} · {date}
      </summary>
      <p className="my-2">
        {t(
          'Read-only comparison of On hand (current) and On hand (new). Keep the original count for verification. Blank targets are not zeros.',
        )}
      </p>
      <div className="my-2">
        <strong>
          {t('Target review')} · {items.length}
        </strong>
        <p>
          {t('Changed')} {changes.length} · {t('Unchanged target')}{' '}
          {items.filter((x) => x.difference === 0n).length} · {t('No target entered')}{' '}
          {items.filter((x) => x.target === null && !x.invalid).length} · {t('Invalid target')}{' '}
          {items.filter((x) => x.invalid).length}
        </p>
        <label className="block py-2">
          <input type="checkbox" checked={edited} onChange={(e) => setEdited(e.target.checked)} />{' '}
          {t('Review only edited or invalid rows')}
        </label>
        {edited && !focus.length && <p role="status">{t('No edited or invalid quantities.')}</p>}
      </div>
      {(edited ? focus : items).map((row) => (
        <div className="border-t py-2" key={row.sku}>
          <strong>
            {row.sku} · CSV {t('Line')} {row.line}
          </strong>
          <p>
            {row.original} →{' '}
            {row.invalid
              ? t('Invalid target · check the whole number on this line.')
              : (row.target ?? t('No target entered'))}
          </p>
          {row.difference !== null && (
            <p>
              {row.difference === 0n
                ? t('No quantity change')
                : t('Proposed difference') + ' · ' + String(row.difference)}
            </p>
          )}
        </div>
      ))}
      {!items.some((x) => x.difference !== null && x.difference !== 0n) &&
        !items.some((x) => x.invalid) && (
          <p>{t('No changed quantities here. If you intended a change, check On hand (new).')}</p>
        )}
      {items.some((x) => x.target !== null) && (
        <FollowUp file={file} location={location} date={date} />
      )}
    </details>
  );
}
