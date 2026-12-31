import { useState } from 'react';
import { PickupBasket } from './PickupBasket';
import type { Requests } from './basket';
import { t, message } from '../i18n';
import { LocationComparison } from './LocationComparison';
import { stockBalance, type selectSnapshot, type SnapshotFile } from './inventorySnapshot';

type Counts = ReturnType<typeof selectSnapshot>;
function availability(row: Counts[number]) {
  if (row.available < 0) return t('Negative availability. Check allocations and the latest count.');
  if (row.available > row.onHand) return t('Available exceeds on hand. Verify both counts.');
  if (row.available === 0 && row.onHand > 0)
    return t('Stock on hand but none available. Check reservations before promising pickup.');
  return null;
}

export function StockChecks({
  rows,
  file,
  location,
  date,
}: {
  rows: Counts;
  file: SnapshotFile;
  location: string;
  date: string;
}) {
  const [requests, setRequests] = useState<Requests>({});
  return (
    <section aria-label={t('Check before selling')} className="space-y-2">
      <h3 className="font-semibold">{t('Check before selling')}</h3>
      <PickupBasket file={file} date={date} requests={requests} setRequests={setRequests} />
      <ul className="space-y-2">
        {rows.map((row) => {
          const warning = availability(row);
          const balance = stockBalance(row);
          return (
            <li key={row.sku} className="rounded-lg bg-slate-50 p-3 text-sm">
              <p className="font-semibold">
                {row.sku} · CSV {t('Line')} {row.line}
              </p>
              {warning && <p className="font-medium text-amber-900">{warning}</p>}
              <p>
                {t('On hand − available')} · {String(BigInt(row.onHand) - BigInt(row.available))}
              </p>
              <p>
                {t('Committed units')} · {row.committed ?? t('Unknown')}
              </p>
              <p>
                {t('Unavailable units')} · {row.unavailable ?? t('Unknown')}
              </p>
              {balance ? (
                <>
                  <p>
                    {t('Available + committed + unavailable')} · {row.available} + {row.committed} +{' '}
                    {row.unavailable} = {String(balance.sum)}
                  </p>
                  {balance.difference === 0n ? (
                    <p>{t('Counts match')}</p>
                  ) : (
                    <p className="font-medium text-amber-900">
                      {message(
                        'Check source counts. On hand minus the three states is {difference}.',
                        { difference: String(balance.difference) },
                      )}
                    </p>
                  )}
                </>
              ) : (
                <p>{t('Include committed and unavailable counts to check the balance.')}</p>
              )}
              <p className="mt-2 font-medium">
                {t('Incoming units')} · {row.incoming ?? t('Unknown')}
              </p>
              <p>
                {row.incoming
                  ? t('Confirm the arrival date and receipt before counting these as available.')
                  : t('Check open orders before reordering. This count cannot confirm all orders.')}
              </p>
              <LocationComparison
                request={requests[row.sku] ?? ''}
                setRequest={(value) => setRequests({ ...requests, [row.sku]: value })}
                file={file}
                location={location}
                date={date}
                sku={row.sku}
              />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
