import { useState } from 'react';
import { t } from '../i18n';
import type { Quotes } from './promotion';
import { listMargins } from './listMargins';
import { rateText } from './rates';
import { usd } from './briefText';

export function ListMargins({ quotes }: { quotes: Quotes }) {
  const [goal, setGoal] = useState('40');
  const [only, setOnly] = useState(false);
  const rows = listMargins(quotes, goal);
  const shown = rows?.filter((line) => !only || line.meets);
  return (
    <details className="my-3 rounded-lg border p-3">
      <summary className="cursor-pointer font-semibold text-blue-800">
        {t('Compare list margins')}
      </summary>
      <p className="my-2">
        {t(
          'Use the unit prices above before discounts. Sorted by (price − cost) ÷ price. Check the goal before rounding. A positive price is required.',
        )}
      </p>
      <label>
        {t('Minimum gross margin (%)')}
        <input
          className="block w-full max-w-32 rounded border border-slate-400 p-2 text-base"
          inputMode="decimal"
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
          aria-invalid={!rows}
        />
      </label>
      <label className="my-3 block">
        <input type="checkbox" checked={only} onChange={(e) => setOnly(e.target.checked)} />{' '}
        {t('Show matches only')}
      </label>
      {!rows ? (
        <p role="alert">{t('Enter 0–100 with up to two decimals.')}</p>
      ) : (
        <div aria-live="polite">
          <p>
            {t('Meets goal')} · {rows.filter((r) => r.meets).length} / {rows.length} ·{' '}
            {t('Cannot assess')} · {rows.filter((r) => r.meets === null).length}
          </p>
          {!rows.length ? (
            <p>{t('Enter a unit price above to start.')}</p>
          ) : !shown?.length ? (
            <p>{t('No matches at this margin.')}</p>
          ) : (
            <ol className="my-2 space-y-2 break-words">
              {shown.map((line) => (
                <li className="rounded bg-slate-50 p-2" key={line.sku}>
                  <strong>
                    {line.sku} ·{' '}
                    {line.meets === null
                      ? t('Cannot assess')
                      : line.meets
                        ? t('Meets goal')
                        : t('Below goal')}
                  </strong>
                  <p>
                    {t('Gross margin')} {line.margin ? rateText(line.margin) : t('Unavailable')} ·{' '}
                    {t('Cost ceiling')} {usd(line.ceiling)}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </div>
      )}
      <p className="mt-2 text-slate-600">
        {t(
          'Cost ceiling = price × (100% − goal), rounded down to cents. This limit never fills a missing cost.',
        )}
      </p>
    </details>
  );
}
