import { t } from '../i18n';
import { sourceLabel } from './weekly';
import { ContributionBars } from './ContributionBars';
import { ProfitMethod } from './ProfitMethod';
import { useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { weeklyBrief } from './brief';
import { nextCheck, usd } from './briefText';
import { ProfitHistory } from './ProfitHistory';

type Brief = ReturnType<typeof weeklyBrief>;
function focusPanel(node: HTMLElement | null) {
  node?.focus({ preventScroll: true });
  node?.scrollIntoView({ block: 'center', behavior: 'instant' });
}

export function ProductEvidence({
  pair,
  breakdown,
  review,
  tied,
}: {
  pair: NonNullable<Brief['followUp']>;
  breakdown: NonNullable<Brief['breakdown']>;
  review: boolean;
  tied: boolean;
}) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  function close() {
    setOpen(false);
    button.current?.focus();
  }
  const { sku, prior, now, current, previous } = pair;
  return (
    <>
      <button
        type="button"
        ref={button}
        aria-expanded={open}
        className="mt-auto flex min-h-9 items-center gap-1 self-start text-sm font-semibold text-blue-700 hover:underline"
        aria-label={(open ? t('Close ') : t('Open ')) + sku + t(' gross profit evidence')}
        onClick={() => setOpen(!open)}
      >
        {t('Profit evidence')} <ArrowRight aria-hidden="true" size={16} />
      </button>
      {open && (
        <section
          tabIndex={-1}
          ref={focusPanel}
          aria-label={sku + t(' profit evidence')}
          className="space-y-2 rounded-lg border border-indigo-100 p-3 focus:outline-2 focus:outline-indigo-700"
          onKeyDown={(event) => {
            if (event.key === 'Escape') close();
          }}
        >
          <h4 className="font-semibold">
            {sku} {t('· Gross profit change')} {usd(pair.profit, true)}
          </h4>
          <p>
            {tied
              ? review
                ? t('Joint largest profit drop while net sales rose.')
                : t('Selected for a returns or margin warning among equal losses.')
              : review
                ? t('Largest product loss during a week of higher sales and lower profit.')
                : t('Largest profit drop among products with a returns or margin warning.')}
          </p>
          <div role="group" aria-label={t('Compared weeks')} className="grid grid-cols-2 gap-2">
            {[
              { source: previous, amount: prior },
              { source: current, amount: now },
            ].map(({ source, amount }) => (
              <div key={source.week} className="rounded-md bg-slate-50 p-2">
                <time dateTime={source.week} className="block text-xs">
                  {source.week}
                </time>
                <strong className="block text-base">{usd(amount.profit)}</strong>
                <span className="text-xs text-slate-600">
                  {t('CSV row')} {source.row}
                  <span className="block">{sourceLabel(source)}</span>
                </span>
              </div>
            ))}
          </div>
          <div
            role="group"
            aria-label={t('Signed product contributions')}
            className="rounded-lg bg-slate-50 p-2 text-xs"
          >
            <p className="mb-1 font-semibold">
              {breakdown.components.some((c) => c.amount > 0n)
                ? t('Declines and offsets')
                : t('Profit contributions')}
            </p>
            <ContributionBars change={breakdown} />
            <p className="mt-2 flex justify-between border-t pt-1 font-semibold">
              {t('Total change')} <span>{usd(pair.profit, true)}</span>
            </p>
          </div>
          <div className="text-xs text-slate-600">
            <p>
              {t('Discounted sales')} {usd(prior.sales)} → {usd(now.sales)}
            </p>
            <p>
              {t('Refunds')} {usd(prior.refunds)} → {usd(now.refunds)}
            </p>
            <p>
              {t('Net cost of goods')} {usd(prior.cost)} → {usd(now.cost)}
            </p>
          </div>
          <p className="border-l-2 border-indigo-400 pl-2 text-sm">{nextCheck(breakdown)}</p>
          <ProfitMethod />
          <ProfitHistory pair={pair} selected />
          <button type="button" className="py-2 font-semibold text-blue-700" onClick={close}>
            {t('Back to')} {sku} {t('follow-up')}
          </button>
        </section>
      )}
    </>
  );
}
