import { t } from '../i18n';
import { amounts } from './brief';
import { usd } from './briefText';
import type { ProductAssessment } from './rules';
import { sourceLabel } from './weekly';

export function ReturnReview({ assessments }: { assessments: ProductAssessment[] }) {
  // These are period totals. A timing difference is not a failed order match.
  const rows = assessments.flatMap(({ current }) =>
    current && Boolean(current.returned) !== Boolean(current.refunds) ? [current] : [],
  );
  if (!rows.length) return null;
  const title = t('Review returns and refunds');
  return (
    <section
      aria-label={title}
      className="space-y-2 rounded-xl bg-white p-4 text-sm ring-1 ring-slate-200"
    >
      <h2 className="font-semibold">
        {title} · {rows[0].week}
      </h2>
      <p>
        {t(
          'Only one total is positive for each SKU below. Weekly totals cannot match orders or show why.',
        )}
      </p>
      <ul className="divide-y divide-slate-100">
        {rows.map((row) => (
          <li key={row.sku} className="space-y-1 py-2">
            <strong>{row.sku}</strong> · {t('Units returned')} {row.returned} · {t('Refunds (USD)')}{' '}
            {usd(amounts(row).refunds)}
            <p>
              {row.returned > 0
                ? t('Check exchange records and refund dates.')
                : t('Check price adjustments and return dates.')}
            </p>
            <p className="text-xs text-slate-600">
              {sourceLabel(row)} · {t('CSV row')} {row.row}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
