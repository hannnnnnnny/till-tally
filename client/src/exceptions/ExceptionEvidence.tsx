import { t } from '../i18n';
import { RateEvidence } from './RateEvidence';
import { priority, gapLabel, ruleVersion, type ProductAssessment } from './rules';
import { sourceLabel, type WeeklyRow } from './weekly';

function Source({ title, row }: { title: string; row?: WeeklyRow }) {
  if (!row)
    return (
      <p>
        {title}
        {t(': no matched source row.')}
      </p>
    );
  return (
    <section className="rounded border p-3">
      <h4 className="font-semibold">
        {title} · {row.week}
      </h4>
      <p>
        {t('Matched weekly CSV row')} {row.row} {t('· SKU')} {row.sku} · {sourceLabel(row)}
      </p>
      <dl className="mt-2 grid grid-cols-2 gap-2 text-sm">
        {Object.entries({
          'Units shipped': row.shipped,
          'Units returned': row.returned,
          'Discounted sales (USD)': row.sales,
          'Refunds (USD)': row.refunds,
          'Net COGS (USD)': row.cogs,
          'Measured stock (units)': row.stock,
          'Inventory snapshot': row.snapshot,
          'Supplier lead (days)': row.lead,
        }).map(([name, value]) => (
          <div key={t(name)}>
            <dt>{t(name)}</dt>
            <dd className="font-semibold">{value ?? t('Missing')}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
export function ExceptionEvidence({
  assessment: a,
  historical,
}: {
  assessment: ProductAssessment;
  historical: boolean;
}) {
  return (
    <section className="mt-4 space-y-3 border-t pt-4" aria-label={a.sku + t(' evidence')}>
      <h3 className="text-lg font-semibold">
        {a.sku} {t('evidence')}
      </h3>
      <p>
        {t('Rule version')} {ruleVersion}
        {t('. Compare seven-day UTC periods ending')} {a.week} {t('and')} {a.priorWeek}.
      </p>
      {[...a.findings]
        .sort((x, y) => priority.indexOf(x.severity) - priority.indexOf(y.severity))
        .map((f) => (
          <div key={f.rule}>
            <h4 className="font-semibold">
              {t(f.rule)} · {f.severity === 'insufficient_data' ? t('Unavailable') : t(f.severity)}
            </h4>
            {f.rates && <RateEvidence rates={f.rates} week={a.week} priorWeek={a.priorWeek} />}
            <p>{f.explanation}</p>
            {f.shortfall && a.current && (
              <p>
                {t('Estimated gap ·')} {gapLabel(f.shortfall)}
                {t('. Units =')} {a.current.shipped} {t('shipped ÷ 7 ×')} {a.current.lead}{' '}
                {t('lead days −')} {a.current.stock}{' '}
                {t('on hand. Incoming stock excluded. This is not an order quantity.')}
              </p>
            )}
            {f.severity !== 'normal' && (
              <p>
                {historical && f.rule === 'Stock cover' && f.cover !== undefined
                  ? t('Compare the dated count with delivery records for ') + a.week + '.'
                  : f.action}
              </p>
            )}
          </div>
        ))}
      <p>{t('Cover assumes the viewed week’s shipping rate continues.')}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <Source title={historical ? t('Viewed week') : t('Current week')} row={a.current} />
        <Source title={t('Prior week')} row={a.previous} />
      </div>
    </section>
  );
}
