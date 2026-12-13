import { useRef, useState } from 'react';
import { WeeklyBrief } from './WeeklyBrief';
import { ExceptionEvidence } from './ExceptionEvidence';
import type { WeeklyRow } from './weekly';
import { assess, priority, type Severity } from './rules';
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
  const firstButton = useRef<HTMLButtonElement>(null);
  const assessments = assess(rows);
  const [selected, setSelected] = useState<string | null>(null);
  const active = assessments.find((a) => a.sku === selected && a.severity !== 'normal');
  const issues = assessments.filter((a) => a.severity !== 'normal');
  return (
    <>
      <WeeklyBrief
        assessments={assessments}
        openFirst={() => {
          setSelected(issues[0].sku);
          firstButton.current?.focus();
          firstButton.current?.scrollIntoView({ block: 'start' });
        }}
      />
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
                          ref={a === issues[0] ? firstButton : undefined}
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
