import { dateFormatterForLanguage } from '../i18n';
import { t } from '../i18n';
import { type DashboardKpiCard, type DashboardSummary } from './types';
import { createCurrencyFormatter } from '../lib/format';

const currencyFormatter = createCurrencyFormatter();

const countFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 0,
});

const percentFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 1,
  minimumFractionDigits: 1,
});

const compactDateFormatter = dateFormatterForLanguage('en-US', {
  month: 'short',
  day: 'numeric',
});

const compactDateWithYearFormatter = dateFormatterForLanguage('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

export function buildDashboardKpiCards(summary: DashboardSummary): DashboardKpiCard[] {
  const { kpis } = summary;

  return [
    {
      label: t('Total Sales'),
      value: formatCurrency(kpis.totalSales),
      helper: t('Revenue in range'),
      tone: 'neutral',
    },
    {
      label: t('Gross Profit'),
      value: formatCurrency(kpis.grossProfit),
      helper: t('Sales minus cost'),
      tone: 'success',
    },
    {
      label: t('Gross Margin'),
      value: `${percentFormatter.format(kpis.grossMarginPct)}%`,
      helper: t('Profit as sales %'),
      tone: 'success',
    },
    {
      label: t('Orders'),
      value: countFormatter.format(kpis.orders),
      helper: t('Completed orders'),
      tone: 'neutral',
    },
    {
      label: t('Average Order Value'),
      value: formatCurrency(kpis.averageOrderValue),
      helper: t('Sales per order'),
      tone: 'neutral',
    },
    {
      label: t('Low Stock Items'),
      value: countFormatter.format(kpis.lowStockItems),
      helper: t('Needs restock'),
      tone: 'warning',
    },
    {
      label: t('Slow Movers'),
      value: countFormatter.format(kpis.slowMovers),
      helper: t('Inventory attention'),
      tone: 'warning',
    },
  ];
}

export function formatDashboardRange(summary: DashboardSummary): string {
  const from = parseDateOnly(summary.range.from);
  const to = parseDateOnly(summary.range.to);

  return `${compactDateFormatter.format(from)} - ${compactDateWithYearFormatter.format(to)}`;
}

function formatCurrency(value: number): string {
  return currencyFormatter.format(value);
}

function parseDateOnly(value: string): Date {
  return new Date(`${value}T00:00:00.000Z`);
}
