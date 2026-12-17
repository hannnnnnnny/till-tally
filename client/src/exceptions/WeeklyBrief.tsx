import { useRef } from 'react';
import { currentTotals, weeklyBrief } from './brief';
import type { ProductAssessment } from './rules';

function usd(value: bigint | null, change = false) {
  if (value === null) return 'Unavailable';
  const sign = value < 0n ? '−' : change && value > 0n ? '+' : '';
  const amount = value < 0n ? -value : value;
  return (
    sign +
    '$' +
    (amount / 100n).toLocaleString('en-US') +
    '.' +
    String(amount % 100n).padStart(2, '0')
  );
}

function Metric({
  label,
  prior,
  current,
  delta,
}: {
  label: string;
  prior: bigint | null;
  current: bigint | null;
  delta: bigint | null;
}) {
  return (
    <div>
      <dt className="text-sm text-slate-600">{label}</dt>
      <dd className="font-semibold text-xl tabular-nums">{usd(delta, true)}</dd>
      <dd className="text-sm text-slate-600">
        {usd(prior)} → {usd(current)}
      </dd>
    </div>
  );
}

type Brief = ReturnType<typeof weeklyBrief>;

function check(change: NonNullable<Brief['breakdown']>) {
  const factors = new Intl.ListFormat('en').format(change.checks);
  return (
    'Check ' +
    factors +
    ' (' +
    usd(change.lowest) +
    (change.checks.length > 1 ? ' each' : '') +
    ').'
  );
}

function contributions(change: NonNullable<Brief['breakdown']>) {
  return change.components.map(({ name, amount }) => name + ' ' + usd(amount, true)).join(' · ');
}

function decision(brief: Brief) {
  if (brief.excluded.length)
    return (
      'Partial comparison. ' +
      brief.missingRows
        .map(({ week, skus }) => 'Add rows for ' + week + ' · ' + skus.join(', ') + '.')
        .join(' ') +
      (brief.profit === null ? ' Supply missing net costs for the matched rows.' : '')
    );
  if (brief.profit === null)
    return (
      'Gross profit is incomplete. Check net costs for ' +
      brief.pairs
        .filter((p) => p.profit === null)
        .map((p) => p.sku)
        .join(', ') +
      '.'
    );
  if (brief.review) return 'Net sales rose but gross profit fell overall.';
  if (brief.net > 0n && brief.profit < 0n)
    return 'Net sales rose. The overall gross profit decline was below the review threshold.';
  if (brief.profit < 0n) return 'Overall gross profit fell. Net sales did not increase.';
  return brief.profit > 0n ? 'Overall gross profit rose.' : 'Overall gross profit was unchanged.';
}

export function WeeklyBrief({ assessments }: { assessments: ProductAssessment[] }) {
  const comparison = useRef<HTMLDetailsElement>(null);
  const leadRows = useRef<HTMLTableSectionElement>(null);
  function openEvidence() {
    if (!comparison.current || !leadRows.current) return;
    comparison.current.open = true;
    leadRows.current.focus();
    leadRows.current.scrollIntoView({ block: 'center' });
  }
  const [first] = assessments;
  if (!first) return null;
  const brief = weeklyBrief(assessments);
  const { breakdown, pairs, currentProfit, previousProfit, currentNet, previousNet, net, profit } =
    brief;
  const lead = brief.followUp;
  const latest = currentTotals(assessments);
  return (
    <section
      aria-label="Weekly Business Brief"
      className="space-y-4 rounded-xl border border-slate-200 bg-white p-5"
    >
      <header>
        <h2 className="text-xl font-semibold">Weekly Business Brief</h2>
        <p className="text-sm text-slate-600">
          Weeks ending {first.priorWeek} → {first.week} · UTC · USD
        </p>
      </header>
      {!pairs.length ? (
        <>
          <p>
            {brief.hasPrior
              ? 'Both weeks have rows but no SKUs in common. Supply matching products to compare them.'
              : 'No rows for the prior week. Import the week ending ' +
                first.priorWeek +
                ' to compare.'}
          </p>
          <p>
            Latest week only · {latest.count} reported SKUs · Net sales {usd(latest.net)} · Gross
            profit {usd(latest.profit)}
          </p>

          <p className="text-sm text-slate-600">Provisional · Refunds count when recorded.</p>
        </>
      ) : (
        <>
          {brief.excluded.length > 0 && (
            <p className="font-semibold">Matched SKUs only ({pairs.length})</p>
          )}
          <dl className="grid gap-3 sm:grid-cols-2">
            <Metric label="Net sales" prior={previousNet} current={currentNet} delta={net} />
            <Metric
              label="Gross profit"
              prior={previousProfit}
              current={currentProfit}
              delta={profit}
            />
          </dl>
          <div
            className={
              brief.review || brief.business ? 'border-l-4 border-amber-500 bg-amber-50 p-3' : ''
            }
          >
            <p className="font-semibold">{decision(brief)}</p>
            {brief.business && (
              <div className="mt-3">
                <h3 className="font-semibold">Business follow-up</h3>
                <p>{check(brief.business)}</p>
                <details className="mt-1 text-sm">
                  <summary className="cursor-pointer font-medium underline">
                    Check business totals
                  </summary>
                  <p className="mt-2">Gross profit change across all four SKUs</p>
                  <p className="font-medium tabular-nums">
                    {contributions(brief.business)} = {usd(profit, true)}
                  </p>
                  <p>
                    Sales use later minus earlier amounts. Refunds and net costs use earlier minus
                    later amounts because they reduce gross profit.
                  </p>
                </details>
              </div>
            )}
            {lead && breakdown && (
              <div className="mt-3">
                <h3 className="font-semibold">Product follow-up</h3>
                <p>
                  {lead.sku}{' '}
                  {lead === pairs[0]
                    ? 'had the largest gross profit decline'
                    : 'had a gross profit decline with a warning'}{' '}
                  ({usd(lead.profit)}). {check(breakdown)}
                </p>
                <button type="button" className="mt-2 font-medium underline" onClick={openEvidence}>
                  Open {lead.sku} gross profit evidence
                </button>
              </div>
            )}
          </div>
          <details ref={comparison} className="text-sm">
            <summary className="cursor-pointer font-semibold underline">
              Compare SKUs and check the calculation
            </summary>
            <p className="my-3">
              Weekly CSV rows, earlier → later. Ranked by{' '}
              {profit === null ? 'net sales' : 'gross profit'} change, lowest first.
            </p>
            <table className="w-full table-fixed text-left tabular-nums [overflow-wrap:anywhere]">
              <thead>
                <tr>
                  <th scope="col">SKU</th>
                  <th scope="col">Net sales Δ</th>
                  <th scope="col">Gross profit Δ</th>
                </tr>
              </thead>
              {pairs.map((p) => (
                <tbody
                  key={p.sku}
                  ref={p === lead ? leadRows : undefined}
                  tabIndex={p === lead ? -1 : undefined}
                  aria-label={p.sku + ' weekly comparison'}
                  className="border-t focus:outline-2 focus:outline-slate-800"
                >
                  <tr>
                    <th className="py-2" scope="row">
                      {p.sku}
                    </th>
                    <td>{usd(p.net, true)}</td>
                    <td>{usd(p.profit, true)}</td>
                  </tr>
                  <tr>
                    <td colSpan={3} className="pb-3 text-slate-600">
                      {p === lead && breakdown && (
                        <p className="mb-1 font-medium text-slate-900">
                          Gross profit contributions · {contributions(breakdown)}
                        </p>
                      )}
                      Rows {p.previous.row} → {p.current.row} · Discounted sales{' '}
                      {usd(p.prior.sales)} → {usd(p.now.sales)} · Refunds {usd(p.prior.refunds)} →{' '}
                      {usd(p.now.refunds)} · Net cost of goods {usd(p.prior.cost)} →{' '}
                      {usd(p.now.cost)}
                    </td>
                  </tr>
                </tbody>
              ))}
            </table>
            <p>
              Net sales subtract merchandise refunds once from discounted sales. Gross profit
              subtracts net cost of goods sold, including cost reversals on returns. Tax and
              shipping are excluded. Fees and operating expenses are unavailable.
            </p>
            <p className="mt-2">
              Playbook v2 reviews gross profit declines of at least $1 and 10% of absolute prior
              gross profit. With higher net sales, check the largest product loss. Otherwise, check
              business totals. From zero profit, only the dollar threshold applies. A full
              comparison requires all four SKUs and both weeks of costs.
            </p>
          </details>
          <p className="text-sm text-slate-600">
            Provisional · Refunds count when recorded and may relate to earlier sales.
          </p>
        </>
      )}
      {brief.missingCosts.length > 0 && (
        <div className="text-sm">
          <p className="font-semibold">Net COGS unavailable · Check these weekly CSV rows</p>
          <ul>
            {brief.missingCosts.map((row) => (
              <li key={row.sku + row.week}>
                {row.sku} · {row.week === first.week ? 'Latest' : 'Earlier'} {row.week} · row{' '}
                {row.row}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
