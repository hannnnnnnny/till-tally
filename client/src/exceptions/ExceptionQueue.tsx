import { useState } from 'react';
import { WeeklyBrief } from './WeeklyBrief';
import { ExceptionEvidence } from './ExceptionEvidence';
import type { WeeklyRow } from './weekly';
import { assess, priority, type ProductAssessment, type Severity } from './rules';
const label: Record<Severity, string> = {
  red: 'Red · Stock risk',
  yellow: 'Yellow · Warning',
  insufficient_data: 'Grey · Insufficient data',
  normal: 'Normal',
};
const accent: Record<Severity, string> = {
  red: 'border-red-600',
  yellow: 'border-amber-500',
  insufficient_data: 'border-slate-400',
  normal: 'border-green-600',
};

export function ExceptionQueue({ rows }: { rows: WeeklyRow[] }) {
  const assessments = assess(rows);
  return <WeeklyReview key={assessments[0]?.week} assessments={assessments} />;
}

// Opening evidence is a choice for this week. A new week starts collapsed.
function WeeklyReview({ assessments }: { assessments: ProductAssessment[] }) {
  const [selected, setSelected] = useState<string | null>(null);
  const active = assessments.find((a) => a.sku === selected && a.severity !== 'normal');
  // Count products once, using the same highest-priority finding as the list.
  const groups = priority
    .filter((s) => s !== 'normal')
    .map((s) => ({
      severity: s,
      items: assessments.filter((a) => a.severity === s),
    }));
  const count = groups.reduce((total, group) => total + group.items.length, 0);
  const counts = groups
    .map(({ severity, items }) => {
      const kind =
        severity === 'red' ? 'Stock risk' : severity === 'yellow' ? 'Warnings' : 'Data gaps';
      return kind + ' ' + items.length;
    })
    .join(' · ');
  return (
    <>
      <WeeklyBrief assessments={assessments} />
      <section aria-label="Prioritized exceptions" className="space-y-4">
        {assessments.length === 0 ? (
          <p>No weekly observations available.</p>
        ) : count === 0 ? (
          <p>Week ending {assessments[0].week} · No alerts or data gaps among assessed products.</p>
        ) : (
          <p>
            Week ending {assessments[0].week} · {count} {count === 1 ? 'product' : 'products'} ·{' '}
            {counts}
          </p>
        )}
        {groups.map(({ severity: s, items: group }) => {
          if (!group.length) return null;
          return (
            <section key={s}>
              <h2 className="mb-2 text-lg font-semibold">{label[s]}</h2>
              <ul className="space-y-2">
                {group.map((a) => {
                  const first = a.findings.find((f) => f.severity === s)!;
                  return (
                    <li
                      key={a.sku}
                      className={'rounded-lg border border-l-4 bg-white p-4 ' + accent[s]}
                    >
                      <button
                        type="button"
                        className="w-full text-left focus-visible:outline-2"
                        aria-expanded={active?.sku === a.sku}
                        onClick={() => setSelected(active?.sku === a.sku ? null : a.sku)}
                      >
                        <strong>{a.sku}</strong> · {first.rule}
                        <span className="block text-sm">{first.explanation}</span>
                      </button>
                      {active?.sku === a.sku && <ExceptionEvidence assessment={a} />}
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </section>
    </>
  );
}
