import { ListMargins } from './ListMargins';
import { useState } from 'react';
import { t } from '../i18n';
import { catalog } from './weekly';
import { promotion, type Quotes } from './promotion';
import { usd } from './briefText';
import { rateText } from './rates';

const sample: Quotes = {
  STOCK: { price: '20', cost: '16' },
  CONTROL: { price: '20', cost: '15' },
  RETURNS: { price: '20', cost: '0' },
  UNKNOWN: { price: '20', cost: '' },
};
export function PromotionCheck() {
  const [quotes, write] = useState<Quotes>({});
  const [percent, setPercent] = useState('25');
  const [reset, setReset] = useState(0);
  const rows = promotion(quotes, percent);
  const losses = rows?.filter((r) => r.profit !== null && r.profit < 0n);
  const inputClass = 'block w-full rounded border border-slate-400 p-2 text-base';
  return (
    <details className="rounded-xl border bg-white p-4 text-sm">
      <summary className="cursor-pointer font-semibold">
        {t('Check a planned discount')}{' '}
        {losses?.length ? '· ' + t('Below cost') + ' · ' + losses.length : null}
      </summary>
      <p className="my-3">
        {t(
          'Synthetic USD per unit. Enter your own example or load sample prices. Separate from weekly history. Reload or reset clears inputs.',
        )}
      </p>
      <div className="flex flex-wrap items-end gap-3">
        <label>
          {t('Discount (%)')}
          <input
            className={inputClass + ' max-w-32'}
            inputMode="decimal"
            value={percent}
            onChange={(e) => setPercent(e.target.value)}
            aria-invalid={!rows}
          />
        </label>
        {!Object.keys(quotes).length ? (
          <button
            type="button"
            className="rounded bg-blue-700 p-2 text-white"
            onClick={() => {
              write(sample);
            }}
          >
            {t('Use sample prices')}
          </button>
        ) : (
          <button
            type="button"
            className="rounded border p-2"
            onClick={() => {
              write({});
              setReset((n) => n + 1);
              setPercent('25');
            }}
          >
            {t('Clear scenario')}
          </button>
        )}
      </div>
      {!rows && <p role="alert">{t('Enter 0–100 with up to two decimals.')}</p>}
      <div className="my-3 grid gap-2 sm:grid-cols-2">
        {catalog.map((sku) => {
          const quote = quotes[sku] ?? { price: '', cost: '' };
          return (
            <fieldset className="min-w-0 rounded border p-2" key={sku}>
              <legend>{sku}</legend>
              <div className="grid grid-cols-2 gap-2">
                {(['price', 'cost'] as const).map((key) => {
                  const name = key === 'price' ? t('Unit price') : t('Unit cost');
                  return (
                    <label className="min-w-0" key={key}>
                      {name}
                      <input
                        value={quote[key]}
                        aria-label={name + ' · ' + sku}
                        inputMode="decimal"
                        className={inputClass}
                        onChange={(e) =>
                          write({ ...quotes, [sku]: { ...quote, [key]: e.target.value } })
                        }
                      />
                    </label>
                  );
                })}
              </div>
            </fieldset>
          );
        })}
      </div>
      <p>
        {t(
          'Check exclusions or reduce the discount on loss-making items. Each unit discount rounds half up to cents. Gross profit = discounted price minus cost. No fees, tax or stacked offers.',
        )}
      </p>
      <ul aria-live="polite" className="mt-3 space-y-2 break-words">
        {rows?.map(({ sku, saving, after, profit, price, cost }) => (
          <li
            key={sku}
            className={
              profit !== null && profit < 0n ? 'rounded bg-rose-50 p-3' : 'rounded bg-slate-50 p-3'
            }
          >
            <strong>
              {sku} ·{' '}
              {profit === null
                ? (price === null && quotes[sku].price.trim()) ||
                  (cost === null && quotes[sku].cost.trim())
                  ? t('Use nonnegative amounts with up to 12 whole digits and two decimals.')
                  : !quotes[sku].price.trim()
                    ? t('Enter price')
                    : t('Enter cost')
                : profit < 0n
                  ? t('Below cost')
                  : profit === 0n
                    ? t('At cost')
                    : t('Above cost')}
            </strong>
            <p>
              {t('Unit discount')} {usd(saving)} · {t('After discount')} {usd(after)}
            </p>
            {profit !== null && (
              <p>
                {t('Gross profit')} {usd(profit)} · {t('Gross margin')}{' '}
                {after ? rateText({ numerator: profit, denominator: after }) : t('Unavailable')}
              </p>
            )}
          </li>
        ))}
      </ul>
      <ListMargins key={reset} quotes={quotes} />
    </details>
  );
}
