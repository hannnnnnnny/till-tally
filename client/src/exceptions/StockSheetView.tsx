import { zeroHistory } from './zeroHistory';
import { sourceLabel, type WeeklyRow } from './weekly';
import './stockSheet.css';
import { downloadSheet } from './stockSheetCsv';
import { t } from '../i18n';
import { usd } from './briefText';
import type { ProductAssessment } from './rules';
import { stockSheet, stockNotes } from './stockSheet';

function LastPositive({ rows, sku, week }: { rows: WeeklyRow[]; sku: string; week: string }) {
  const prior = zeroHistory(rows, sku, week);
  if (!prior) return <p>{t('No earlier positive week-end count in this history.')}</p>;
  const { positive, zeros, sundays } = prior;
  return (
    <div className="my-2 rounded bg-slate-50 p-2 text-xs">
      <p className="font-semibold">
        {t('Latest positive week-end count')} · {positive.week} · {positive.stock}
      </p>
      <p>
        {sourceLabel(positive)} · {t('Line')} {positive.row}
      </p>
      <p>
        {t('Zero counts / Sundays since then')} · {zeros} / {sundays}
      </p>
      <p>
        {t(
          'Check receipts and any missing weeks. These counts cannot establish how long stock was unavailable.',
        )}
      </p>
    </div>
  );
}
export function StockSheet({
  rows,
  assessments,
  latestWeek,
}: {
  rows: WeeklyRow[];
  latestWeek: string;
  assessments: ProductAssessment[];
}) {
  const sheet = stockSheet(assessments);
  if (!sheet) return null;
  const historical = sheet.week !== latestWeek;
  const notes = historical
    ? {
        ...stockNotes,
        zero: 'Zero on hand · review receipt records',
        below_lead: 'Estimated cover was below lead time · review deliveries',
      }
    : stockNotes;
  return (
    <details className="stock-sheet my-4 rounded-xl border bg-white p-4 text-sm text-slate-900">
      <summary className="cursor-pointer font-semibold">
        {historical && t('Historical review ·')} {t('Weekly stock sheet')} · {sheet.week}{' '}
        {t('· UTC · USD · Synthetic demo')}
      </summary>
      <div className="sheet-tools my-3 flex flex-wrap gap-2">
        <button
          className="rounded-lg border border-slate-400 p-2 font-semibold"
          type="button"
          onClick={() => downloadSheet(sheet)}
        >
          {t('Download stock CSV')}
        </button>
        <button
          type="button"
          className="rounded-lg border border-slate-400 p-2 font-semibold"
          onClick={() => window.print()}
        >
          {t('Print stock sheet')}
        </button>
      </div>
      <p className="my-2">
        {t(
          'Reported SKUs only. Net units are shipments less returns. Net sales are sales less refunds (USD).',
        )}
      </p>
      {sheet.missing.length > 0 && (
        <p className="font-bold text-amber-900">
          {t('No row this week')} · {sheet.missing.join(', ')}
        </p>
      )}
      <p className="my-2 font-semibold">
        {t('Net units shipped')} {String(sheet.netUnits)} · {t('Net sales')} {usd(sheet.net)}
      </p>
      <div className="grid gap-3 md:grid-cols-2">
        {sheet.lines.map((item) => (
          <section key={item.sku} className="rounded-lg border p-3">
            <h3 className="font-bold">{item.sku}</h3>
            <p
              className={
                item.status === 'counted' ? 'text-slate-600' : 'font-semibold text-amber-900'
              }
            >
              {t(notes[item.status])}
            </p>
            {item.status === 'zero' && (
              <LastPositive rows={rows} sku={item.sku} week={sheet.week} />
            )}
            <dl className="my-2 grid grid-cols-2 gap-1 break-words tabular-nums">
              {[
                ['Units shipped', item.shipped],
                ['Units returned', item.returned],
                ['Net units shipped', String(item.netUnits)],
                ['On-hand count', item.stock ?? t('Missing')],
                ['Snapshot date', item.snapshot ?? t('Missing')],
                ['Sales before refunds', usd(item.sales)],
                ['Refunds', usd(item.refunds)],
                ['Net sales', usd(item.net)],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-xs text-slate-600">{t(String(label))}</dt>
                  <dd className="font-medium">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="text-xs">
              {t(item.source)} · {t('Line')} {item.line}
            </p>
          </section>
        ))}
      </div>
    </details>
  );
}
