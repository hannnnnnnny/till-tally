import {
  ArrowDownRight,
  ArrowUpRight,
  ArrowRight,
  CalendarDays,
  Wallet,
  Coins,
  PackageOpen,
  TrendingDown,
} from 'lucide-react';
import { useRef } from 'react';
import { currentTotals, weeklyBrief } from './brief';
import type { ProductAssessment } from './rules';

import { ProfitBars, ProfitHistory } from './ProfitHistory';
import { CopyBrief } from './CopyBrief';
import {
  summaryText,
  check,
  checkTitle,
  contributions,
  decision,
  historyLabel,
  noComparison,
  usd,
} from './briefText';

function Metric({
  label,
  current,
  delta,
  icon: Icon,
}: {
  label: string;
  current: bigint | null;
  delta?: bigint | null;
  icon: typeof Wallet;
}) {
  const tone =
    delta && delta > 0n
      ? 'bg-emerald-50 text-emerald-800'
      : delta && delta < 0n
        ? 'bg-rose-50 text-rose-800'
        : 'bg-slate-100 text-slate-700';
  const Arrow = delta && delta < 0n ? ArrowDownRight : ArrowUpRight;
  return (
    <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-5">
      <dt className="flex items-center gap-2 text-sm font-medium text-slate-600">
        <Icon size={17} className="shrink-0 text-blue-700" aria-hidden="true" />
        {label}
      </dt>
      <dd className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5">
        <span
          className={
            current === null
              ? 'text-lg font-semibold'
              : 'text-2xl font-bold tracking-tight sm:text-4xl'
          }
        >
          <span className="sr-only">Latest week </span>
          {usd(current)}
        </span>
        {delta !== undefined && (
          <span
            className={
              'inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold sm:text-sm ' +
              tone
            }
          >
            {delta !== null && delta !== 0n && <Arrow size={15} aria-hidden="true" />}
            <span className="sr-only">Change from prior week </span>
            {delta === null ? 'No comparison' : usd(delta, true)}
          </span>
        )}
      </dd>
    </div>
  );
}

function StockPriority({ item, open }: { item: ProductAssessment; open: () => void }) {
  const cover = item.findings.find((f) => f.severity === 'red')?.cover;
  const lead = item.current?.lead;
  if (cover === undefined || !lead) return null;
  return (
    <article className="flex flex-col gap-2 sm:gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <h3 className="flex flex-wrap items-center gap-2 font-semibold text-rose-800">
        <PackageOpen size={18} aria-hidden="true" />
        Stock risk{' '}
        <span className="ml-auto rounded bg-slate-100 px-2 py-1 text-xs text-slate-700">
          {item.sku}
        </span>
      </h3>
      <p className="text-lg font-semibold tracking-tight">Check the next delivery date</p>
      <div>
        <div className="mb-2 flex flex-wrap justify-between gap-1 text-sm text-slate-600">
          <span>
            <strong className="text-slate-900">
              {cover > 0 && cover < 0.01 ? '<0.01' : Number(cover.toFixed(2))}{' '}
              {cover === 1 ? 'day' : 'days'}
            </strong>{' '}
            est. cover
          </span>
          <span>
            <strong className="text-slate-900">
              {lead} {lead === 1 ? 'day' : 'days'}
            </strong>{' '}
            lead time
          </span>
        </div>
        <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-rose-500"
            style={{ width: (100 * cover) / lead + '%' }}
          />
        </div>
      </div>
      <button
        type="button"
        className="mt-auto flex min-h-9 items-center gap-1 self-start text-sm font-semibold text-blue-700 hover:underline"
        aria-label={'Stock evidence for ' + item.sku}
        onClick={open}
      >
        Stock evidence <ArrowRight aria-hidden="true" size={16} />
      </button>
    </article>
  );
}

export function WeeklyBrief({
  assessments,
  stock,
  openStock,
}: {
  assessments: ProductAssessment[];
  stock?: ProductAssessment;
  openStock: () => void;
}) {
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
  const summary = summaryText(brief, latest, first.priorWeek, first.week);
  const businessAction = brief.business && (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <h3 className="font-semibold">Business follow-up</h3>
      <p>{check(brief.business)}</p>
      <details className="mt-1 text-sm">
        <summary className="cursor-pointer font-medium underline">Check business totals</summary>
        <p className="mt-2">Gross profit change across all four SKUs</p>
        <p className="font-medium tabular-nums">
          {contributions(brief.business)} = {usd(profit, true)}
        </p>
        <p>
          Sales use later minus earlier amounts. Refunds and net costs use earlier minus later
          amounts because they reduce gross profit.
        </p>
      </details>
    </div>
  );
  const matched = pairs.length > 0;
  const incomplete = brief.excluded.length > 0 || profit === null;
  return (
    <section aria-label="Weekly Business Brief" className="space-y-4">
      <header>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Weekly brief</h1>
          <CopyBrief key={summary} text={summary} />
        </div>
        <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-xs sm:text-sm text-slate-600">
          <CalendarDays size={15} aria-hidden="true" />
          <span>
            Week ending <time dateTime={first.week}>{first.week}</time>
          </span>
          {matched && (
            <span>
              vs <time dateTime={first.priorWeek}>{first.priorWeek}</time>
            </span>
          )}
          <span>· USD / UTC</span>
        </p>
      </header>
      {!matched ? (
        <div className="rounded-lg bg-amber-50 p-3 text-sm text-amber-950">
          <p className="font-semibold">Latest week only · {latest.count} reported SKUs</p>
          <p>{noComparison(brief, first.priorWeek)}</p>
        </div>
      ) : (
        incomplete && (
          <div className="rounded-lg bg-amber-50 p-3 text-sm text-amber-950">
            {brief.excluded.length > 0 && (
              <p className="font-semibold">Matched SKUs only ({pairs.length})</p>
            )}
            <p>{decision(brief)}</p>
          </div>
        )
      )}
      <dl className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,9.25rem),1fr))] gap-3 sm:gap-4">
        <Metric
          icon={Wallet}
          label="Net sales"
          current={matched ? currentNet : latest.net}
          delta={matched ? net : undefined}
        />
        <Metric
          icon={Coins}
          label="Gross profit"
          current={matched ? currentProfit : latest.profit}
          delta={matched ? profit : undefined}
        />
      </dl>
      <p className="text-xs text-slate-600">Provisional · Refunds may relate to earlier sales.</p>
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
      {(stock || lead || brief.business) && (
        <section className="space-y-3 pt-1 text-sm">
          <h2 className="text-lg font-semibold tracking-tight">Check first</h2>
          <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
            {stock && <StockPriority item={stock} open={openStock} />}
            {lead && breakdown && (
              <article className="flex flex-col gap-2 sm:gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
                <h3
                  aria-label="Product follow-up"
                  className="flex flex-wrap items-center gap-2 font-semibold text-indigo-800"
                >
                  <TrendingDown size={18} aria-hidden="true" />
                  Product follow-up{' '}
                  <span className="ml-auto rounded bg-slate-100 px-2 py-1 text-xs text-slate-700">
                    {lead.sku}
                  </span>
                </h3>
                <div>
                  <p className="text-lg font-semibold tracking-tight">{checkTitle(breakdown)}</p>
                  <p className="flex justify-between gap-2 text-slate-600">
                    <span>
                      Contribution to profit{breakdown.checks.length > 1 ? ' (each)' : ''}
                    </span>
                    <strong className="text-slate-900">{usd(breakdown.lowest, true)}</strong>
                  </p>
                  <p className="flex justify-between gap-2 text-slate-600">
                    <span>
                      <span className="sr-only">{lead.sku} </span>Gross profit change
                    </span>{' '}
                    <strong className="text-slate-900">{usd(lead.profit, true)}</strong>
                  </p>
                </div>
                <p className="text-xs text-slate-600">{historyLabel(lead.history)}</p>
                <ProfitBars pair={lead} />
                <button
                  type="button"
                  className="mt-auto flex min-h-9 items-center gap-1 self-start text-sm font-semibold text-blue-700 hover:underline"
                  aria-label={'Open ' + lead.sku + ' gross profit evidence'}
                  onClick={openEvidence}
                >
                  Profit evidence <ArrowRight aria-hidden="true" size={16} />
                </button>
              </article>
            )}
            {!(stock && lead) && businessAction}
          </div>
        </section>
      )}
      {matched && (
        <details
          ref={comparison}
          className="rounded-xl border border-slate-200 bg-white p-4 text-sm"
        >
          <summary className="cursor-pointer font-semibold text-blue-700">
            Compare SKUs and check the calculation
          </summary>
          {stock && lead && businessAction}
          {!incomplete && <p className="mt-3 font-semibold">{decision(brief)}</p>}
          <p className="mt-2">
            Net sales {usd(previousNet)} → {usd(currentNet)} · Gross profit {usd(previousProfit)} →{' '}
            {usd(currentProfit)}
          </p>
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
                    Rows {p.previous.row} → {p.current.row} · Discounted sales {usd(p.prior.sales)}{' '}
                    → {usd(p.now.sales)} · Refunds {usd(p.prior.refunds)} → {usd(p.now.refunds)} ·
                    Net cost of goods {usd(p.prior.cost)} → {usd(p.now.cost)}
                    <ProfitHistory pair={p} selected={p === lead} />
                  </td>
                </tr>
              </tbody>
            ))}
          </table>
          <p>
            Refunds count when recorded. Net sales subtract merchandise refunds once from discounted
            sales. Gross profit subtracts net cost of goods sold, including cost reversals on
            returns. Tax and shipping are excluded. Fees and operating expenses are unavailable.
          </p>
          <p className="mt-2">
            Playbook v2 reviews gross profit declines of at least $1 and 10% of absolute prior gross
            profit. With higher net sales, check the largest product loss. Otherwise, check business
            totals. From zero profit, only the dollar threshold applies. A full comparison requires
            all four SKUs and both weeks of costs.
          </p>
        </details>
      )}
    </section>
  );
}
