import { downloadCsv } from './downloadCsv';
import { physicalCsv } from './physicalCsv';
import { useState } from 'react';
import { t } from '../i18n';
import { physicalReview, type CountRoster } from './physical';

export function PhysicalTake({
  rows,
  location,
  date,
}: {
  rows: CountRoster;
  location: string;
  date: string;
}) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [selection, setSelection] = useState<string[] | null>(null);
  const review = physicalReview(rows, values);
  const { items, outstanding, differences } = review;
  return (
    <details className="rounded-lg border p-3 text-sm">
      <summary className="cursor-pointer font-semibold">
        {t('Physical stock take')} · {location} · {date}
      </summary>
      <p className="my-2">
        {t(
          'Only exported rows at this location. Leave uncounted items blank. Enter 0 only after checking. Changing the date, location or file clears these entries. Recorded inventory stays unchanged.',
        )}
      </p>
      <p role="status" className="font-semibold">
        {t('Still to count or correct')} · {outstanding.length} / {items.length}
      </p>
      <div className="my-2 flex flex-wrap gap-2">
        <button
          className="rounded border p-2"
          type="button"
          onClick={() => setSelection(outstanding.map((x) => x.sku))}
        >
          {t('Show items to count')} ({outstanding.length})
        </button>
        <button
          className="rounded border p-2"
          type="button"
          onClick={() => setSelection(differences.map((x) => x.sku))}
        >
          {t('Recount differences')} ({differences.length})
        </button>
        <button className="rounded border p-2" type="button" onClick={() => setSelection(null)}>
          {t('Show all count rows')}
        </button>
      </div>
      <div aria-live="polite">
        {selection?.length === 0 && t('No rows in this selection. Show all rows to continue.')}
      </div>
      {selection && selection.length > 0 && (
        <p className="text-xs">
          {t('This list stays fixed while you type. Select a filter again to refresh.')}
        </p>
      )}
      {items
        .filter((item) => !selection || selection.includes(item.sku))
        .map((item) => {
          const id = 'physical-' + item.sku;
          return (
            <div key={item.sku} className="my-3 border-t pt-2">
              <label className="block font-medium" htmlFor={id}>
                {item.sku} · {t('Physical quantity')}
              </label>
              <p className="text-xs">
                {t('On hand (current)')} {item.onHand} · CSV {t('Line')} {item.line}
              </p>
              <input
                className="my-2 w-full max-w-xs rounded border border-slate-400 p-2"
                id={id}
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={item.input}
                aria-invalid={item.invalid}
                aria-describedby={id + '-result'}
                onChange={(e) => setValues({ ...values, [item.sku]: e.target.value })}
              />
              <div
                id={id + '-result'}
                className={item.quantity === null ? 'font-medium text-amber-900' : ''}
              >
                {item.invalid
                  ? t('Enter a whole number of zero or more. Leave blank if not counted.')
                  : item.quantity === null
                    ? t('Not counted')
                    : item.quantity === 0
                      ? t('Counted zero')
                      : t('Count entered')}
                {item.difference !== null && (
                  <p>
                    {t('Physical minus recorded')} · {item.quantity} − ({item.onHand}) ={' '}
                    {String(item.difference).replace('-', '−')}
                  </p>
                )}
                {item.difference !== null && item.difference !== 0n && (
                  <p className="font-medium text-amber-900">
                    {t('Recheck counts and intervening stock movements before adjusting records.')}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      <button
        type="button"
        className="rounded border border-slate-400 p-2 font-semibold"
        onClick={() =>
          downloadCsv(physicalCsv(review, location, date), 'physical-' + date + '.csv')
        }
      >
        {t('Download all count rows')}
      </button>
      <p className="text-xs">
        {t(
          'Includes hidden rows. Blank quantities are unconfirmed. This file does not update inventory.',
        )}
      </p>
    </details>
  );
}
