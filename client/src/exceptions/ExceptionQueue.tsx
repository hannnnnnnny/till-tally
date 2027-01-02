import { MinimumWatch } from './MinimumWatch';
import type { Minimums } from './minimums';
import { StockSheet } from './StockSheetView';
import { ReturnReview } from './ReturnReview';
import { currentLanguage, t } from '../i18n';
import { rateText } from './rates';
import { coverDays, leadDays } from './briefText';
import { ChevronDown } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { WeeklyBrief } from './WeeklyBrief';
import { ExceptionEvidence } from './ExceptionEvidence';
import type { WeeklyRow } from './weekly';
import { assess, priority, type ProductAssessment, type Severity } from './rules';
const label: Record<Severity, string> = {
  red: 'Stock risk',
  yellow: 'Warning',
  insufficient_data: 'Data gap',
  normal: 'Normal',
};
const accent: Record<Severity, string> = {
  red: 'bg-rose-50 text-rose-800',
  yellow: 'bg-amber-50 text-amber-900',
  insufficient_data: 'bg-slate-100 text-slate-700',
  normal: 'bg-green-50 text-green-800',
};

function ruleName(f: ProductAssessment['findings'][number]) {
  if (f.severity !== 'insufficient_data') return t(f.rule);
  if (f.rule === 'Returns spike') return t('Return rate');
  if (f.rule === 'Gross margin decline') return t('Gross margin');
  return t(f.rule);
}
function findingSummary(item: ProductAssessment, first: ProductAssessment['findings'][number]) {
  const { rates, cover } = first;
  if (cover !== undefined && item.current?.lead)
    return coverDays(cover) + t(' est. cover / ') + leadDays(item.current.lead) + t(' lead');
  if (rates)
    return (
      rateText(rates.prior) + ' → ' + rateText(rates.current) + ' · ' + rateText(rates.change, true)
    );
  return null;
}
function additionalFindings(
  item: ProductAssessment,
  primary: ProductAssessment['findings'][number],
) {
  return (['yellow', 'insufficient_data'] as const)
    .flatMap((severity) => {
      const count = item.findings.filter((f) => f !== primary && f.severity === severity).length;
      const name = severity === 'yellow' ? t('warning') : t('gap');
      return count
        ? [count + ' ' + name + (count === 1 || currentLanguage() !== 'en' ? '' : 's')]
        : [];
    })
    .join(' · ');
}

export function ExceptionQueue({ rows, latestWeek }: { rows: WeeklyRow[]; latestWeek: string }) {
  const assessments = assess(rows);
  const [values, change] = useState<Minimums>({});
  return (
    <WeeklyReview
      rows={rows}
      values={values}
      change={change}
      latestWeek={latestWeek}
      key={assessments[0]?.week}
      assessments={assessments}
    />
  );
}

// Opening evidence is a choice for this week. A new week starts collapsed.
function WeeklyReview({
  rows,
  values,
  change,
  assessments,
  latestWeek,
}: {
  rows: WeeklyRow[];
  values: Minimums;
  change: (v: Minimums) => void;
  assessments: ProductAssessment[];
  latestWeek: string;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const active = assessments.find((a) => a.sku === selected && a.severity !== 'normal');
  // Count products once, using the same highest-priority finding as the list.
  const groups = priority
    .filter((s) => s !== 'normal')
    .map((s) => ({
      severity: s,
      items: assessments.filter((a) => a.severity === s),
    }));
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const [origin, setOrigin] = useState<HTMLButtonElement | null>(null);
  // A correction may remove a shortcut while the SKU still has another finding.
  useEffect(() => {
    if (origin && !origin.isConnected) setOrigin(null);
  }, [origin, assessments]);
  function returnToBrief() {
    setSelected(null);
    setOrigin(null);
    origin?.focus();
  }
  function openEvidence(sku: string, source: HTMLButtonElement) {
    setOrigin(source);
    const node = buttons.current.get(sku);
    if (!node) return;
    setSelected(sku);
    node.focus({ preventScroll: true });
    requestAnimationFrame(() => {
      if (document.activeElement === node)
        node.scrollIntoView({ block: 'start', behavior: 'instant' });
    });
  }
  const count = groups.reduce((total, group) => total + group.items.length, 0);
  const counts = groups
    .map(({ severity, items }) => {
      const kind =
        severity === 'red'
          ? t('Stock risk')
          : severity === 'yellow'
            ? t('Warnings')
            : t('Data gaps');
      return kind + ' ' + items.length;
    })
    .join(' · ');
  return (
    <>
      <WeeklyBrief latestWeek={latestWeek} assessments={assessments} openEvidence={openEvidence} />
      <MinimumWatch
        values={values}
        change={change}
        items={assessments}
        historical={assessments[0]?.week !== latestWeek}
      />
      <StockSheet rows={rows} latestWeek={latestWeek} assessments={assessments} />
      <ReturnReview assessments={assessments} />
      <section aria-label={t('Prioritized exceptions')} className="space-y-3 text-sm">
        <div className="flex flex-wrap items-baseline justify-between gap-1 text-slate-600">
          <h2 className="text-lg font-semibold tracking-tight text-slate-900">{t('Exceptions')}</h2>
          {assessments.length === 0 ? (
            <p>{t('No weekly observations available.')}</p>
          ) : count === 0 ? (
            <p>
              {t('Week ending')} {assessments[0].week}{' '}
              {t('· No alerts or data gaps among assessed products.')}
            </p>
          ) : (
            <p>
              {t('By top priority ·')} {count} {count === 1 ? t('product') : t('products')} ·{' '}
              {counts}
            </p>
          )}
        </div>
        <div className="overflow-hidden rounded-xl bg-white ring-1 ring-slate-200">
          {groups.map(({ severity: s, items: group }) => {
            if (!group.length) return null;
            return (
              <ul key={s}>
                {group.map((a) => {
                  const first = a.findings.find((f) => f.severity === s)!;
                  const summary = findingSummary(a, first);
                  const extra = additionalFindings(a, first);
                  return (
                    <li key={a.sku} className="border-b border-slate-100">
                      <button
                        ref={(node) => {
                          if (node) buttons.current.set(a.sku, node);
                          else buttons.current.delete(a.sku);
                        }}
                        type="button"
                        className="flex w-full scroll-mt-4 items-center justify-between gap-2 px-4 py-3 text-left hover:bg-slate-50 focus-visible:outline-2 focus-visible:-outline-offset-2"
                        aria-expanded={active?.sku === a.sku}
                        onKeyDown={(event) => {
                          if (event.key === 'Escape' && origin && active === a) returnToBrief();
                        }}
                        onClick={() => {
                          setOrigin(null);
                          setSelected(active?.sku === a.sku ? null : a.sku);
                        }}
                      >
                        <span>
                          <strong>{a.sku}</strong> · {ruleName(first)}
                          {summary && (
                            <span className="block text-xs font-medium text-slate-700 tabular-nums">
                              {summary}
                            </span>
                          )}
                          {extra && (
                            <span className="block text-xs font-medium text-slate-600">
                              {t('Also ·')} {extra}
                            </span>
                          )}
                        </span>
                        <span
                          className={
                            'ml-auto shrink-0 rounded-md px-2 py-1 text-xs font-semibold ' +
                            accent[s]
                          }
                        >
                          {t(label[s])}
                        </span>
                        <ChevronDown
                          size={16}
                          aria-hidden="true"
                          className={
                            'shrink-0 text-slate-500 ' + (active?.sku === a.sku ? 'rotate-180' : '')
                          }
                        />
                      </button>
                      {active?.sku === a.sku && (
                        <div className="px-4 pb-4">
                          {origin && (
                            <button
                              type="button"
                              className="py-2 font-semibold text-blue-700 underline"
                              onClick={returnToBrief}
                            >
                              {t('Back to weekly brief')}
                            </button>
                          )}
                          <ExceptionEvidence assessment={a} historical={a.week !== latestWeek} />
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            );
          })}
        </div>
      </section>
    </>
  );
}
