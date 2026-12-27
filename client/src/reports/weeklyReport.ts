import { dateFormatterForLanguage } from '../i18n';
import { t, currentLanguage } from '../i18n';
import { type WeeklyReport } from './types';

export type WeeklyReportTone = 'neutral' | 'success' | 'warning';

export type WeeklyReportMetricCard = {
  label: string;
  value: string;
  helper: string;
  tone: WeeklyReportTone;
};

export type WeeklyReportInsight = {
  title: string;
  description: string;
  tone: WeeklyReportTone;
};

const compactDateFormatter = dateFormatterForLanguage('en-US', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});

const compactDateWithYearFormatter = dateFormatterForLanguage('en-US', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
  year: 'numeric',
});

const countFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 0,
});

const percentFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 1,
  minimumFractionDigits: 1,
});

export function buildWeeklyReportMetricCards(report: WeeklyReport): WeeklyReportMetricCard[] {
  return [
    {
      helper:
        report.salesChangePercent === null
          ? t('No previous week comparison')
          : t('Compared with previous week'),
      label: t('Sales Change'),
      tone: getSalesChangeTone(report.salesChangePercent),
      value: formatSalesChange(report.salesChangePercent),
    },
    {
      helper: report.topCategory ? t('Highest revenue category') : t('No category sales this week'),
      label: t('Top Category'),
      tone: report.topCategory ? 'success' : 'neutral',
      value: report.topCategory ?? t('No sales yet'),
    },
    {
      helper: report.lowStockCount > 0 ? t('Needs replenishment') : t('Stock levels stable'),
      label: t('Low Stock'),
      tone: report.lowStockCount > 0 ? 'warning' : 'success',
      value: countFormatter.format(report.lowStockCount),
    },
    {
      helper: report.slowMoverCount > 0 ? t('Consider markdowns') : t('No stale stock flagged'),
      label: t('Slow Movers'),
      tone: report.slowMoverCount > 0 ? 'warning' : 'success',
      value: countFormatter.format(report.slowMoverCount),
    },
  ];
}

export function buildWeeklyReportWarnings(report: WeeklyReport): WeeklyReportInsight[] {
  const warnings: WeeklyReportInsight[] = [];

  if (report.salesChangePercent !== null && report.salesChangePercent < 0) {
    warnings.push({
      description: t(
        'Review channel mix, stock availability, and recent campaigns before next week.',
      ),
      title: `${t('Sales decreased by ')}${formatPercent(Math.abs(report.salesChangePercent))}`,
      tone: 'warning',
    });
  }

  if (report.lowStockCount > 0) {
    warnings.push({
      description: t('Prioritise products that are still selling and are close to stocking out.'),
      title: `${countFormatter.format(report.lowStockCount)} ${pluralize(
        'product',
        report.lowStockCount,
      )} ${currentLanguage() !== 'en' ? '' : report.lowStockCount === 1 ? 'is' : 'are'}${t(' low in stock')}`,
      tone: 'warning',
    });
  }

  if (report.slowMoverCount > 0) {
    warnings.push({
      description: t(
        'Use discounts, bundles, or merchandising changes to release cash from slow stock.',
      ),
      title: `${countFormatter.format(report.slowMoverCount)} ${pluralize(
        'product',
        report.slowMoverCount,
      )} ${report.slowMoverCount === 1 ? t('is a slow mover') : t('are slow movers')}`,
      tone: 'warning',
    });
  }

  return warnings;
}

export function buildWeeklyReportSuggestedActions(report: WeeklyReport): WeeklyReportInsight[] {
  const actions: WeeklyReportInsight[] = [];

  if (report.salesChangePercent !== null && report.salesChangePercent < 0) {
    actions.push({
      description: t(
        'Compare the losing channels and products against the previous week before changing spend.',
      ),
      title: t('Investigate the sales drop'),
      tone: 'warning',
    });
  }

  if (report.lowStockCount > 0) {
    actions.push({
      description: t(
        'Check supplier lead times and reorder items that also appear in top-product rankings.',
      ),
      title: t('Restock low inventory'),
      tone: 'warning',
    });
  }

  if (report.slowMoverCount > 0) {
    actions.push({
      description: t(
        'Create a markdown or bundle plan for products that have not moved in 60 days.',
      ),
      title: t('Review slow movers'),
      tone: 'warning',
    });
  }

  if (report.topCategory) {
    actions.push({
      description: t(
        'Feature the winning category in merchandising, ads, and replenishment decisions.',
      ),
      title: `${t('Lean into ')}${report.topCategory}`,
      tone: 'success',
    });
  }

  if (actions.length === 0) {
    actions.push({
      description: t('No urgent inventory or sales risks were detected for this week.'),
      title: t('Keep monitoring the weekly trend'),
      tone: 'success',
    });
  }

  return actions;
}

export function formatWeeklyReportRange(report: WeeklyReport): string {
  const weekStart = parseDateOnly(report.weekStart);
  const weekEnd = parseDateOnly(report.weekEnd);

  return `${compactDateFormatter.format(weekStart)} - ${compactDateWithYearFormatter.format(weekEnd)}`;
}

export function formatWeeklyReportGeneratedAt(value: string): string {
  const generatedAt = new Date(value);

  if (Number.isNaN(generatedAt.getTime())) {
    return t('Generated recently');
  }

  return `${t('Generated ')}${compactDateWithYearFormatter.format(generatedAt)}`;
}

export function getWeeklyReportToneClass(tone: WeeklyReportTone): string {
  if (tone === 'success') {
    return 'border-emerald-200 bg-emerald-50 text-emerald-800';
  }

  if (tone === 'warning') {
    return 'border-amber-200 bg-amber-50 text-amber-800';
  }

  return 'border-slate-200 bg-slate-50 text-slate-700';
}

function getSalesChangeTone(value: number | null): WeeklyReportTone {
  if (value === null || value === 0) {
    return 'neutral';
  }

  return value > 0 ? 'success' : 'warning';
}

function formatSalesChange(value: number | null): string {
  if (value === null) {
    return t('No comparison');
  }

  if (value > 0) {
    return `+${formatPercent(value)}`;
  }

  if (value < 0) {
    return `-${formatPercent(Math.abs(value))}`;
  }

  return '0.0%';
}

function formatPercent(value: number): string {
  return `${percentFormatter.format(value)}%`;
}

function parseDateOnly(value: string): Date {
  return new Date(`${value}T00:00:00.000Z`);
}

function pluralize(word: string, count: number): string {
  return t(count === 1 ? word : `${word}s`);
}
