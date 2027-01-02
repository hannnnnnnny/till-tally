import { useState } from 'react';
import { t } from '../i18n';
import type { SnapshotFile } from './inventorySnapshot';
import { transferReview } from './transfer';
const labels = {
  minimum: 'Destination minimum',
  maximum: 'Destination maximum',
  reserve: 'Keep at source',
} as const;
export function TransferCheck({
  file,
  location,
  date,
}: {
  file: SnapshotFile;
  location: string;
  date: string;
}) {
  const [source, setSource] = useState('');
  const [policy, change] = useState({ minimum: '', maximum: '', reserve: '' });
  if (file.locations.length < 2) return null;
  const rows = transferReview(file, date, location, source, policy);
  return (
    <details className="rounded-lg border p-3 text-sm [overflow-wrap:anywhere]">
      <summary className="cursor-pointer font-semibold">
        {t('Check a transfer')} · {t('Destination')} {location} · {date}
      </summary>
      <p className="my-2">
        {t(
          'Below minimum, fill toward maximum using only available units above the source reserve. Same limits for all destination rows. Verify current stock and transfer eligibility. No transfer is created.',
        )}
      </p>
      <label>
        {t('Transfer from')}{' '}
        <select className="max-w-full" value={source} onChange={(e) => setSource(e.target.value)}>
          <option value="">{t('Choose a location')}</option>
          {file.locations
            .filter((l) => l !== location)
            .map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
        </select>
      </label>
      <div className="my-3 grid gap-2 sm:grid-cols-3">
        {(['minimum', 'maximum', 'reserve'] as const).map((k) => (
          <label className="min-w-0" key={k}>
            {t(labels[k])}
            <input
              inputMode="numeric"
              className="block w-full rounded border border-slate-400 p-2 text-base"
              value={policy[k]}
              onChange={(e) => change({ ...policy, [k]: e.target.value })}
            />
          </label>
        ))}
      </div>
      {source && !rows && (
        <p role="status">
          {t('Enter three nonnegative whole counts. Minimum cannot exceed maximum.')}
        </p>
      )}
      <ul aria-live="polite" className="space-y-2">
        {rows?.map(({ sku, a, b, plan }) => (
          <li key={sku} className="rounded bg-slate-50 p-2">
            <strong>
              {sku} · {plan ? t('Units to review') + ' · ' + plan.units : t('Check both locations')}
            </strong>
            {plan ? (
              plan.need ? (
                <p>
                  {t('Gap to maximum')} {plan.need} · {t('Source surplus')} {plan.spare} ·{' '}
                  {t('Short of maximum after transfer')} {plan.left}
                </p>
              ) : (
                <p>{t('At or above trigger')}</p>
              )
            ) : (
              <p>
                {t(
                  'Verify balanced counts, nonnegative availability and zero incoming at the destination.',
                )}
              </p>
            )}
            {([a, b] as const).map((count, i) => (
              <p key={i}>
                {i === 0 ? source : location} ·{' '}
                {count ? (
                  <>
                    CSV {t('Line')} {count.line} · {t('Available to sell')} {count.available}
                    {plan && ' → ' + (i === 0 ? plan.afterSource : plan.afterDestination)} ·{' '}
                    {t('Incoming units')} {count.incoming ?? t('Unknown')}
                  </>
                ) : (
                  t('Missing or invalid row')
                )}
              </p>
            ))}
          </li>
        ))}
      </ul>
    </details>
  );
}
