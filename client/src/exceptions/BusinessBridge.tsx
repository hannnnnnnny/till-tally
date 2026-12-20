import type { weeklyBrief } from './brief';
import { usd } from './briefText';

export function BusinessBridge({ brief }: { brief: ReturnType<typeof weeklyBrief> }) {
  const { bridge, profit, previousProfit, currentProfit } = brief;
  if (!bridge) return null;
  const max = Math.max(1, ...bridge.components.map((part) => Math.abs(Number(part.amount))));
  return (
    <details className="my-2 rounded-lg bg-slate-50 p-3 text-sm">
      <summary className="cursor-pointer font-semibold text-blue-700">
        Check business totals
      </summary>
      <p className="my-2">
        Gross profit across all four SKUs · {usd(previousProfit)} → {usd(currentProfit)}
      </p>
      <dl className="space-y-1 text-xs">
        {bridge.components.map(({ name, amount }) => (
          <div className="grid grid-cols-[1fr_1fr_1fr] items-center gap-2" key={name}>
            <dt>{name}</dt>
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
      <p className="mt-2 border-t pt-2 font-semibold">
        {bridge.components.map((c) => '(' + usd(c.amount, true) + ')').join(' + ')} ={' '}
        {usd(profit, true)}
      </p>
      <p className="mt-1 text-xs text-slate-600">
        Sales use later minus earlier. Refunds and net costs use earlier minus later because they
        reduce profit.
      </p>
    </details>
  );
}
