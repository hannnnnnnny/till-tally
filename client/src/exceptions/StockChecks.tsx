import { t } from '../i18n';
import type { selectSnapshot } from './inventorySnapshot';

type Counts = ReturnType<typeof selectSnapshot>;
function availability(row: Counts[number]) {
  if (row.available < 0) return t('Negative availability. Check allocations and the latest count.');
  if (row.available > row.onHand) return t('Available exceeds on hand. Verify both counts.');
  if (row.available === 0 && row.onHand > 0)
    return t('Stock on hand but none available. Check reservations before promising pickup.');
  return null;
}

export function StockChecks({ rows }: { rows: Counts }) {
  return (
    <section aria-label={t('Check before selling')} className="space-y-2">
      <h3 className="font-semibold">{t('Check before selling')}</h3>
      <ul className="space-y-2">
        {rows.map((row) => {
          const warning = availability(row);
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
            </li>
          );
        })}
      </ul>
    </section>
  );
}
