import { t } from '../i18n';
import { marginSnapshot } from './marginSnapshot';
import { rateText } from './rates';
import { sourceLabel } from './weekly';
import { BusinessBridge } from './BusinessBridge';
import { ProfitMethod } from './ProfitMethod';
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
import { ProductEvidence } from './ProductEvidence';
import { currentTotals, weeklyBrief } from './brief';
import { gapLabel, type ProductAssessment } from './rules';

import { ProfitBars, ProfitHistory } from './ProfitHistory';
import { CopyBrief } from './CopyBrief';
import {
  marginLabel,
  offsetLabel,
  nextCheck,
  countCheck,
  reportedGap,
  reportedLine,
  summaryText,
  comparisonBasis,
  coverDays,
  leadDays,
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
  historical,
}: {
  label: string;
  current: bigint | null;
  delta?: bigint | null;
  icon: typeof Wallet;
  historical: boolean;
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
          <span className="sr-only">
            {historical ? t('Viewed') : t('Latest')} {t('week')}{' '}
          </span>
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
            <span className="sr-only">{t('Change from prior week')} </span>
            {delta === null ? t('Cost missing') : usd(delta, true)}
          </span>
        )}
      </dd>
    </div>
  );
}

function StockPriority({
  item,
  open,
  historical,
}: {
  item: ProductAssessment;
  open: React.MouseEventHandler<HTMLButtonElement>;
  historical: boolean;
}) {
  const { cover, shortfall } = item.findings.find((f) => f.severity === 'red') ?? {};
  const lead = item.current?.lead;
  if (cover === undefined || !lead) return null;
  return (
    <article className="flex flex-col gap-1.5 sm:gap-3 rounded-2xl border border-slate-200 bg-white p-3 sm:p-5">
      <h3 className="flex flex-wrap items-center gap-2 font-semibold text-rose-800">
        <PackageOpen size={18} aria-hidden="true" />
        {t('Stock risk')}{' '}
        <span className="ml-auto rounded bg-slate-100 px-2 py-1 text-xs text-slate-700">
          {item.sku}
        </span>
      </h3>
      <p className="text-lg font-semibold tracking-tight">
        {historical ? t('Review delivery records') : t('Check the next delivery date')}
      </p>
      <div>
        <div className="mb-2 flex flex-wrap justify-between gap-1 text-sm text-slate-600">
          <span>
            <strong className="text-slate-900">{coverDays(cover)}</strong> {t('est. cover')}
          </span>
          <span>
            <strong className="text-slate-900">{leadDays(lead)}</strong> {t('lead time')}
          </span>
        </div>
        <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-rose-500">
          <div className="h-full bg-slate-200" style={{ width: (100 * cover) / lead + '%' }} />
        </div>
        {shortfall && (
          <p className="mt-1 text-right font-medium text-rose-800 text-xs">
            {t('Est.')} {gapLabel(shortfall)} {t('at this rate')}
          </p>
        )}
      </div>
      <button
        type="button"
        className="mt-auto flex min-h-9 items-center gap-1 self-start text-sm font-semibold text-blue-700 hover:underline"
        aria-label={t('Stock evidence for ') + item.sku}
        onClick={open}
      >
        {t('Stock evidence')} <ArrowRight aria-hidden="true" size={16} />
      </button>
    </article>
  );
}

export function WeeklyBrief({
  assessments,
  openEvidence,
  latestWeek,
}: {
  assessments: ProductAssessment[];
  openEvidence: (sku: string, origin: HTMLButtonElement) => void;
  latestWeek: string;
}) {
  const [first] = assessments;
  if (!first) return null;
  const historical = first.week !== latestWeek;
  const brief = weeklyBrief(assessments);
  const { breakdown, pairs, currentProfit, previousProfit, currentNet, previousNet, net, profit } =
    brief;
  const [stock, ...otherRisks] = brief.stockRisks;
  const lead = brief.followUp;
  const { returnCheck } = brief;
  const latest = currentTotals(assessments);
  const snapshot = marginSnapshot(assessments);
  const losses = snapshot.filter((item) => item.action);
  const title = t('Reported SKU margins') + ' · ' + first.week;
  const lossCount = t('SKUs with gross losses') + ' · ' + losses.length;
  const summary = [
    summaryText(brief, latest, first.priorWeek, first.week, latestWeek),
    ...(losses.length
      ? [
          title,
          lossCount,
          ...losses.map((item) => [item.result, item.evidence, item.action].join(' · ')),
        ]
      : []),
  ].join('\n');
  const businessAction = brief.business && (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <h3 className="font-semibold">{t('Business follow-up')}</h3>
      <p>{check(brief.business)}</p>
      <BusinessBridge brief={brief} />
    </div>
  );
  const matched = pairs.length > 0;
  const incomplete = brief.excluded.length > 0 || profit === null;
  return (
    <section aria-label={t('Weekly Business Brief')} className="space-y-3 sm:space-y-4">
      <header>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{t('Weekly brief')}</h1>
          <CopyBrief key={summary} text={summary} />
        </div>
        <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-xs sm:text-sm text-slate-600">
          <CalendarDays size={15} aria-hidden="true" />
          <span>
            {historical ? t('Viewing') : t('Week ending')}{' '}
            <time dateTime={first.week}>{first.week}</time>
          </span>
          {matched && (
            <span>
              {t('vs')} <time dateTime={first.priorWeek}>{first.priorWeek}</time>
            </span>
          )}
          {historical && (
            <strong>
              {t('· Latest loaded')} {latestWeek}
            </strong>
          )}
          <span>{t('· USD / UTC')}</span>
          <strong className="rounded bg-slate-200 px-1.5 text-slate-700">
            {comparisonBasis(brief, latest.count, historical)}
          </strong>
        </p>
      </header>
      {(!matched || incomplete) && (
        <aside
          aria-label={t('Comparison limits')}
          className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-950"
        >
          {!matched ? (
            <p>{noComparison(brief, first.priorWeek)}</p>
          ) : (
            brief.excluded.length > 0 && <p>{decision(brief)}</p>
          )}
          {brief.priorGaps.map((row) => (
            <p key={row.sku}>{reportedGap(row)}</p>
          ))}
          {brief.missingCosts.length > 0 && (
            <div className="text-sm">
              <p className="font-semibold">{t('Check net COGS in these CSV rows')}</p>
              <ul>
                {brief.missingCosts.map((row) => (
                  <li key={row.sku + row.week}>
                    {row.sku} ·{' '}
                    {row.week === first.week
                      ? historical
                        ? t('Viewed')
                        : t('Latest')
                      : t('Earlier')}{' '}
                    {row.week} {t('· row')} {row.row} · {sourceLabel(row)}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      )}
      <dl
        aria-label={
          matched && brief.excluded.length ? t('Matched SKUs only') : t('Viewed week totals')
        }
        className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,9.25rem),1fr))] gap-3 sm:gap-4"
      >
        <Metric
          historical={historical}
          icon={Wallet}
          label={t('Net sales')}
          current={matched ? currentNet : latest.net}
          delta={matched ? net : undefined}
        />
        <Metric
          historical={historical}
          icon={Coins}
          label={t('Gross profit')}
          current={matched ? currentProfit : latest.profit}
          delta={matched ? profit : undefined}
        />
      </dl>
      {brief.reported && (
        <aside
          aria-label={t('Reported week')}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs tabular-nums"
        >
          {reportedLine(brief, first.week)}
          {brief.reportedGaps.map((row) => (
            <p key={row.sku} className="mt-1 font-medium text-amber-900">
              {reportedGap(row)}
            </p>
          ))}
        </aside>
      )}
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-xs text-slate-600">
        <p>{t('Provisional · Refunds may relate to earlier sales.')}</p>
        <ProfitMethod />
      </div>
      {(stock || lead || brief.business || returnCheck || brief.zeroCounts.length > 0) && (
        <section className="space-y-2 sm:space-y-3 sm:pt-1 text-sm">
          <h2 className="text-lg font-semibold tracking-tight">{t('Check first')}</h2>
          <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
            {stock && (
              <StockPriority
                historical={historical}
                item={stock}
                open={(event) => openEvidence(stock.sku, event.currentTarget)}
              />
            )}
            {brief.zeroCounts.map((item) => (
              <button
                key={item.sku}
                type="button"
                className="rounded-xl bg-amber-50 p-3 text-left font-semibold text-amber-950"
                onClick={(event) => openEvidence(item.sku, event.currentTarget)}
              >
                {countCheck(item.sku, item.week)}{' '}
                <span className="underline">{t('Check stock records')}</span>
              </button>
            ))}
            {lead && breakdown && (
              <article className="flex flex-col gap-1.5 sm:gap-3 rounded-2xl border border-slate-200 bg-white p-3 sm:p-5">
                <h3
                  aria-label={t('Product follow-up')}
                  className="flex flex-wrap items-center gap-2 font-semibold text-indigo-800"
                >
                  <TrendingDown size={18} aria-hidden="true" />
                  {t('Product follow-up')}{' '}
                  <span className="ml-auto rounded bg-slate-100 px-2 py-1 text-xs text-slate-700">
                    {lead.sku}
                  </span>
                </h3>
                <div>
                  <p className="text-lg font-semibold tracking-tight">{checkTitle(breakdown)}</p>
                  <p className="flex justify-between gap-2 text-slate-600">
                    <span>
                      {t('Contribution to profit')}
                      {breakdown.checks.length > 1 ? t(' (each)') : ''}
                    </span>
                    <strong className="text-slate-900">{usd(breakdown.lowest, true)}</strong>
                  </p>
                  <p className="flex justify-between gap-2 text-slate-600">
                    <span>
                      <span className="sr-only">{lead.sku} </span>
                      {t('Gross profit change')}
                    </span>{' '}
                    <strong className="text-slate-900">{usd(lead.profit, true)}</strong>
                  </p>
                </div>
                {brief.equalLosses.length > 0 && (
                  <p className="text-xs font-semibold text-indigo-800">
                    {t('Same profit drop as')} {brief.equalLosses.join(', ')}
                  </p>
                )}
                <p className="text-xs text-slate-600">{historyLabel(lead.history)}</p>
                <ProfitBars pair={lead} />
                <ProductEvidence
                  key={lead.sku}
                  pair={lead}
                  breakdown={breakdown}
                  review={brief.review}
                  tied={brief.equalLosses.length > 0}
                />
              </article>
            )}
            {!(stock && lead) && businessAction}
            {(otherRisks.length > 0 || returnCheck) && (
              <div
                className={
                  'space-y-2 sm:space-y-3 ' +
                  ((stock && lead) || (brief.business && (stock || lead)) ? 'sm:col-span-2' : '')
                }
              >
                {otherRisks.length > 0 && (
                  <div
                    className="rounded-xl border border-slate-200 bg-white p-3 text-sm sm:p-4"
                    role="group"
                    aria-label={t('Other stock risks')}
                  >
                    <strong>
                      {otherRisks.length} {t('more stock')}{' '}
                      {otherRisks.length === 1 ? t('risk') : t('risks')}
                    </strong>
                    {otherRisks.map((item) => {
                      const gap = item.findings.find((f) => f.shortfall)?.shortfall;
                      return (
                        <button
                          type="button"
                          key={item.sku}
                          aria-label={t('Stock evidence for ') + item.sku}
                          onClick={(event) => openEvidence(item.sku, event.currentTarget)}
                          className="mt-1 flex w-full flex-wrap items-center justify-between gap-1 py-2 text-left font-semibold text-rose-800"
                        >
                          <span className="underline">{item.sku}</span>
                          {gap && (
                            <span className="text-xs tabular-nums">
                              {t('Est.')} {gapLabel(gap)}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
                {returnCheck && (
                  <button
                    type="button"
                    onClick={(event) => openEvidence(returnCheck.sku, event.currentTarget)}
                    className="flex w-full items-center gap-x-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 sm:p-4 text-left text-sm font-semibold text-amber-950"
                  >
                    <span>
                      {t('Check recorded returns ·')} {returnCheck.sku}
                    </span>
                    <span className="ml-auto shrink-0 tabular-nums">
                      {rateText(returnCheck.rates.change, true)}
                    </span>
                    <ArrowRight className="hidden sm:block" size={16} aria-hidden="true" />
                  </button>
                )}
              </div>
            )}
          </div>
          {stock && lead && brief.business && (
            <div className="flex flex-wrap items-baseline justify-between gap-x-2 rounded-xl border border-slate-200 bg-white px-4">
              <h3 className="font-semibold">
                {t('Business follow-up ·')} {check(brief.business)}
              </h3>
              <BusinessBridge brief={brief} />
            </div>
          )}
        </section>
      )}
      <details
        key={first.week + lossCount}
        open={losses.length > 0}
        className="rounded-xl border border-slate-200 bg-white px-4 text-sm"
      >
        <summary className="cursor-pointer py-3 font-semibold">
          {title} {losses.length > 0 && <span className="text-rose-800"> · {lossCount}</span>}
        </summary>
        <ul className="divide-y divide-slate-100">
          {snapshot.map((item) => (
            <li key={item.sku} className="py-2">
              <strong className={item.action ? 'text-rose-800' : 'text-slate-900'}>
                {item.result}
              </strong>
              <p className="text-slate-600">{item.evidence}</p>
              {item.action && <p>{item.action}</p>}
            </li>
          ))}
        </ul>
      </details>
      {brief.marginChecks.map((warning) => (
        <button
          key={warning.sku}
          type="button"
          className="block w-full rounded-xl border border-amber-200 bg-amber-50 p-3 text-left text-sm font-semibold text-amber-950 underline"
          onClick={(event) => openEvidence(warning.sku, event.currentTarget)}
        >
          {marginLabel(warning)}
        </button>
      ))}
      {brief.offsetLosses.map((loss) => (
        <details
          key={loss.pair.sku}
          className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm"
        >
          <summary className="cursor-pointer font-semibold">
            {offsetLabel(loss)}
            <span className="mt-1 flex flex-wrap justify-between gap-x-2 font-medium">
              <span>{checkTitle(loss.change)}</span>
              <strong className="tabular-nums text-amber-950">
                {usd(loss.change.lowest)}
                {loss.change.checks.length > 1 ? t(' each') : ''}
              </strong>
            </span>
          </summary>
          <p className="mt-2">{contributions(loss.change)}</p>
          <p>{nextCheck(loss.change)}</p>
          <p>
            {loss.pair.previous.week} {t('· row')} {loss.pair.previous.row} →{' '}
            {loss.pair.current.week} {t('· row')} {loss.pair.current.row}
          </p>
        </details>
      ))}
      {matched && (
        <details className="rounded-xl border border-slate-200 bg-white p-4 text-sm">
          <summary className="cursor-pointer font-semibold text-blue-700">
            {t('Compare SKUs and check the calculation')}
          </summary>
          {!brief.business && <BusinessBridge brief={brief} />}
          {!incomplete && <p className="mt-3 font-semibold">{decision(brief)}</p>}
          <p className="mt-2">
            {t('Net sales')} {usd(previousNet)} → {usd(currentNet)} {t('· Gross profit')}{' '}
            {usd(previousProfit)} → {usd(currentProfit)}
          </p>
          <p className="my-3">
            {t('Weekly CSV rows, earlier → later. Ranked by')}{' '}
            {profit === null ? t('net sales') : t('gross profit')} {t('change, lowest first.')}
          </p>
          <table className="w-full table-fixed text-left tabular-nums [overflow-wrap:anywhere]">
            <thead>
              <tr>
                <th scope="col">SKU</th>
                <th scope="col">{t('Net sales Δ')}</th>
                <th scope="col">{t('Gross profit Δ')}</th>
              </tr>
            </thead>
            {pairs.map((p) => (
              <tbody key={p.sku} aria-label={p.sku + t(' weekly comparison')} className="border-t">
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
                        {t('Gross profit contributions ·')} {contributions(breakdown)}
                      </p>
                    )}
                    <p className="mb-1 font-medium text-slate-900">
                      {t('Net sales')} {usd(p.prior.net)} → {usd(p.now.net)} {t('· Gross profit')}{' '}
                      {usd(p.prior.profit)} → {usd(p.now.profit)}
                    </p>
                    {t('Rows')} {p.previous.row} → {p.current.row} {t('· Discounted sales')}{' '}
                    {usd(p.prior.sales)} → {usd(p.now.sales)} {t('· Refunds')}{' '}
                    {usd(p.prior.refunds)} → {usd(p.now.refunds)} {t('· Net cost of goods')}{' '}
                    {usd(p.prior.cost)} → {usd(p.now.cost)}
                    <p className="text-xs">
                      {p.previous.week} · {sourceLabel(p.previous)} → {p.current.week} ·{' '}
                      {sourceLabel(p.current)}
                    </p>
                    <ProfitHistory pair={p} selected={p === lead} />
                  </td>
                </tr>
              </tbody>
            ))}
          </table>

          <p className="mt-2">
            {t(
              'Playbook v2 reviews gross profit declines of at least $1 and 10% of absolute prior gross profit. With higher net sales, check the largest product loss. Otherwise, check business totals. From zero profit, only the dollar threshold applies. A full comparison requires all four SKUs and both weeks of costs.',
            )}
          </p>
        </details>
      )}
    </section>
  );
}
