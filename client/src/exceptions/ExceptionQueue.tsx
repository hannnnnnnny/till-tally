import { useState } from 'react';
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
  const [selected, setSelected] = useState<string | null>(null);
  const active = assessments.find((a) => a.sku === selected && a.severity !== 'normal');
  const issues = assessments.filter((a) => a.severity !== 'normal');
  return (
    <section aria-label="Prioritized exceptions" className="space-y-4">
      {assessments.length === 0 ? (
        <p>No weekly observations available.</p>
      ) : issues.length === 0 ? (
        <p>No issues for the week ending {assessments[0].week}.</p>
      ) : (
        <p>
          Week ending {assessments[0].week} · {issues.length} products need review
        </p>
      )}
      {priority
        .filter((s) => s !== 'normal')
        .map((s) => {
          const group = issues.filter((a) => a.severity === s);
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
                      {active?.sku === a.sku && <Detail assessment={a} />}
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
    </section>
  );
}
function Detail({ assessment: a }: { assessment: ProductAssessment }) {
  return (
    <div className="mt-3 border-t pt-3">
      <h3 className="font-semibold">{a.sku} evidence</h3>
      <p>
        Week ending {a.week} compared with {a.priorWeek}.
      </p>
    </div>
  );
}
