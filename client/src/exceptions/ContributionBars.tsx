import { t } from '../i18n';
import type { weeklyBrief } from './brief';
import { usd } from './briefText';
type Change = NonNullable<ReturnType<typeof weeklyBrief>['bridge']>;
export function ContributionBars({ change }: { change: Change }) {
  const max = Math.max(1, ...change.components.map((part) => Math.abs(Number(part.amount))));
  return (
    <dl className="space-y-1 text-xs">
      {change.components.map(({ name, amount }) => (
        <div className="grid grid-cols-[1fr_1fr_1fr] items-center gap-2" key={name}>
          <dt>{t(name)}</dt>
          <dd className="col-span-2 grid grid-cols-2 items-center gap-2 text-right font-semibold">
            <span aria-hidden="true" className="relative h-2 bg-slate-200">
              <span className="absolute left-1/2 -top-1 h-4 border-l border-slate-600" />
              <span
                className={
                  'absolute h-full ' +
                  (amount < 0n ? 'right-1/2 bg-rose-600' : 'left-1/2 bg-teal-700')
                }
                style={{ width: (50 * Math.abs(Number(amount))) / max + '%' }}
              />
            </span>
            {usd(amount, true)}
          </dd>
        </div>
      ))}
    </dl>
  );
}
