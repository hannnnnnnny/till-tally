import { t } from '../i18n';
export function ProfitMethod() {
  return (
    <details className="text-xs text-slate-600">
      <summary className="cursor-pointer py-1 font-semibold text-blue-700">
        {t('Profit & margin method')}
      </summary>
      <p className="mt-1">
        {t(
          'Net sales = discounted sales minus merchandise refunds recorded this week. Refunds may relate to older sales. Gross profit = net sales minus net COGS, including cost reversals. Gross margin = gross profit ÷ positive net sales.',
        )}
      </p>
      <p className="mt-1">
        {t(
          'Tax and shipping are excluded. Fees and operating expenses are unavailable. These changes describe the arithmetic only. They cannot establish a cause or net profit.',
        )}
      </p>
    </details>
  );
}
