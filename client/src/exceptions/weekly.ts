import { t, message, LocalizedError } from '../i18n';
import type { ColumnMapping } from '../imports/preview';

import type { WeeklyPreview } from './weeklyCsv';
export const fields = [
  'sku',
  'week_end',
  'shipped',
  'returned',
  'sales',
  'refunds',
  'cogs',
  'on_hand',
  'snapshot_date',
  'lead_days',
] as const;
export const catalog = ['STOCK', 'RETURNS', 'UNKNOWN', 'CONTROL'];
export type WeeklyRow = ReturnType<typeof readRow> & {
  source?: 'Starting sample' | 'Session correction';
};
export const sourceLabel = (row: WeeklyRow) => t(row.source ?? 'Session import');
export class WeeklyFieldError extends LocalizedError {
  constructor(
    readonly field: WeeklyField,
    message: () => string,
  ) {
    super(message);
  }
}
function date(value: string, field: WeeklyField, row: number) {
  const day = new Date(value + 'T00:00:00Z');
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    Number.isNaN(day.valueOf()) ||
    day.toISOString().slice(0, 10) !== value
  )
    throw new WeeklyFieldError(
      field,
      () => t('Use a real date in YYYY-MM-DD format. Check ') + field + t(' on row ') + row + '.',
    );
  return value;
}
function readRow(values: Record<(typeof fields)[number], string>, row: number) {
  function number(field: (typeof fields)[number], integer = false) {
    const value = values[field];
    if (
      !/^\d+(\.\d{1,2})?$/.test(value) ||
      !Number.isSafeInteger(Math.round(Number(value) * 100)) ||
      (integer && !Number.isInteger(Number(value)))
    )
      throw new WeeklyFieldError(
        field,
        () =>
          t('Check ') +
          field +
          t(' on row ') +
          row +
          t('. Enter a nonnegative ') +
          (integer ? t('whole number.') : t('amount.')),
      );
    if (!integer) {
      const [whole, fraction = ''] = value.split('.');
      const cents = Math.round(Number(value) * 100);
      // Evidence and correction previews display JavaScript's shortest decimal.
      // Even a value that rounds back to the right cent can display differently.
      const digits = fraction.replace(/0+$/, '');
      const canonical = whole.replace(/^0+(?=\d)/, '') + (digits ? '.' + digits : '');

      if (
        BigInt(whole + fraction.padEnd(2, '0')) !== BigInt(cents) ||
        String(Number(value)) !== canonical
      )
        throw new WeeklyFieldError(
          field,
          () =>
            t('Cannot preserve exact cents for ') +
            field +
            t(' on row ') +
            row +
            t('. Check the amount and USD units.'),
        );
    }
    return Number(value);
  }
  if (!catalog.includes(values.sku))
    throw new WeeklyFieldError(
      'sku',
      () => t('Unknown synthetic SKU on row ') + row + t('. Use a SKU from the sample.'),
    );
  const week = date(values.week_end, 'week_end', row);
  if (new Date(week + 'T00:00:00Z').getUTCDay() !== 0)
    throw new WeeklyFieldError(
      'week_end',
      () => t('Weeks must end on Sunday. Check row ') + row + '.',
    );
  const lead = values.lead_days ? number('lead_days', true) : null;
  if (lead === 0)
    throw new WeeklyFieldError(
      'lead_days',
      () => t('Lead time must be positive or blank. Check row ') + row + '.',
    );
  return {
    sku: values.sku,
    week,
    shipped: number('shipped', true),
    returned: number('returned', true),
    sales: number('sales'),
    refunds: number('refunds'),
    cogs: values.cogs ? number('cogs') : null,
    stock: values.on_hand ? number('on_hand', true) : null,
    snapshot: values.snapshot_date ? date(values.snapshot_date, 'snapshot_date', row) : null,
    lead,
    row,
  };
}
export type WeeklyField = (typeof fields)[number];
export function mappingProblem(
  headers: string[],
  mapping: ColumnMapping,
): { message: string; field?: WeeklyField } | null {
  if (new Set(headers).size !== headers.length)
    return { message: t('Duplicate column names. Choose a CSV with unique headers.') };
  const assigned = new Map<string, WeeklyField>();
  for (const field of fields) {
    const column = mapping[field];
    if (!column || !headers.includes(column))
      return { field, message: t('Choose a column for ') + field + '.' };
    const other = assigned.get(column);
    if (other)
      return {
        field,
        message: field + t(' shares a column with ') + other + t('. Choose a different column.'),
      };
    assigned.set(column, field);
  }
  return null;
}
export function validateCurrency(preview: WeeklyPreview) {
  // A literal currency column is an explicit declaration. Do not infer units
  // from symbols, filenames or unrelated Shopify metadata.
  const currencies = preview.headers.flatMap((h, index) =>
    h.toLowerCase() === 'currency' ? [index] : [],
  );

  if (!currencies.length) return;
  preview.dataRows.forEach((cells, i) => {
    for (const index of currencies) {
      const code = cells[index]?.toUpperCase();
      if (code && code !== 'USD')
        throw new LocalizedError(
          () =>
            t('Incompatible currency on line ') +
            preview.sourceLines[i] +
            t('. The synthetic demo accepts USD only. No conversion is available.'),
        );
    }
  });
}
export function readWeek(preview: WeeklyPreview, mapping: ColumnMapping) {
  if (!preview.rowsTotal || preview.rowsTotal > 1000)
    throw new LocalizedError(() => t('Choose a CSV with 1–1,000 data rows.'));
  const problem = mappingProblem(preview.headers, mapping);
  if (problem)
    throw new LocalizedError(
      () => t('Map each field to a distinct, uniquely named column. ') + problem.message,
    );
  const indices = fields.map((field) => preview.headers.indexOf(mapping[field]));
  validateCurrency(preview);
  const incoming: WeeklyRow[] = [];
  const problems: WeeklyFieldError[] = [];
  preview.dataRows.forEach((cells, i) => {
    const values = Object.fromEntries(
      fields.map((field, j) => [field, cells[indices[j]] ?? '']),
    ) as Record<(typeof fields)[number], string>;
    try {
      incoming.push(readRow(values, preview.sourceLines[i]));
    } catch (error) {
      if (!(error instanceof WeeklyFieldError)) throw error;
      // A quoted newline can put the physical line far from the spreadsheet row.
      // Only show identifiers from the synthetic catalog, never arbitrary cell text.
      const sku = catalog.find((code) => code === values.sku);
      problems.push(
        sku ? new WeeklyFieldError(error.field, () => sku + ' · ' + error.render()) : error,
      );
    }
  });
  if (problems.length === 1) throw problems[0];
  if (problems.length) {
    const shown = problems.slice(0, 10);
    throw new WeeklyFieldError(problems[0].field, () =>
      [
        message('Row errors ({count}). Showing the first issue on each of {shown} rows.', {
          count: problems.length,
          shown: shown.length,
        }),
        ...shown.map((problem) => problem.render()),
      ].join('\n'),
    );
  }
  const seen = new Map<string, number>();
  for (const row of incoming) {
    const key = row.week + '/' + row.sku;
    const first = seen.get(key);
    if (first !== undefined)
      throw new LocalizedError(
        () =>
          t('Duplicate ') +
          row.sku +
          t(' for ') +
          row.week +
          t(' in this file on lines ') +
          first +
          t(' and ') +
          row.row +
          t('. Keep one row for this SKU and week.'),
      );
    seen.set(key, row.row);
  }
  if (new Set(incoming.map((r) => r.week)).size !== 1)
    throw new WeeklyFieldError('week_end', () => t('Import one week per file.'));
  return incoming;
}

const measuredFields = [
  'shipped',
  'returned',
  'sales',
  'refunds',
  'cogs',
  'stock',
  'snapshot',
  'lead',
] as const;

export function planWeek(
  existing: WeeklyRow[],
  preview: WeeklyPreview,
  mapping: ColumnMapping,
  protectedWeeks: readonly string[] = [],
) {
  const incoming = readWeek(preview, mapping);
  const week = incoming[0].week;
  const saved = existing.filter((r) => r.week === week);
  const matches = incoming.flatMap((row) => {
    const previous = saved.find((r) => r.sku === row.sku);
    return previous ? [{ previous, row }] : [];
  });
  if (!matches.length) return { kind: 'append', week, incoming } as const;
  const complete = matches.length === saved.length && matches.length === incoming.length;
  if (complete) {
    const changes = matches.flatMap(({ previous, row }) =>
      measuredFields
        .filter((key) => row[key] !== previous[key])
        .map((key) => ({
          sku: row.sku,
          key,
          before: previous[key],
          after: row[key],
          savedLine: previous.row,
          line: row.row,
        })),
    );
    if (!changes.length) return { kind: 'unchanged', week, incoming } as const;
    if (!protectedWeeks.includes(week))
      return { kind: 'replace', week, incoming, changes } as const;
  }
  const { previous, row } = matches[0];
  const next = () =>
    protectedWeeks.includes(week)
      ? t('The two starting sample weeks are read-only. Choose a later week.')
      : t(
          'For additions, include only new SKUs. To correct this week, include exactly the saved SKUs: ',
        ) +
        saved.map((r) => r.sku).join(', ') +
        '.';
  throw new LocalizedError(
    () =>
      t('Duplicate ') +
      row.sku +
      t(' for ') +
      week +
      t(' on incoming line ') +
      row.row +
      t(' matches a saved key from line ') +
      previous.row +
      '. ' +
      next(),
  );
}

export function inspectWeek(
  existing: WeeklyRow[],
  preview: WeeklyPreview,
  mapping: ColumnMapping,
  protectedWeeks: readonly string[],
) {
  try {
    const plan = planWeek(existing, preview, mapping, protectedWeeks);
    const title = {
      append: t('Ready to add'),
      unchanged: t('Already loaded · No changes'),
      replace: t('Correction · Confirmation required'),
    }[plan.kind];
    const count = plan.incoming.length;
    return {
      plan,
      description: [
        title,
        plan.week,
        count + (count === 1 ? t(' row') : t(' rows')),
        plan.incoming.map((row) => row.sku).join(', '),
      ].join(' · '),
    } as const;
  } catch (error) {
    return {
      error,
      description:
        t('Cannot import · ') +
        (error instanceof Error ? error.message : t('Check the weekly file.')),
    } as const;
  }
}

export type Replacement = Extract<ReturnType<typeof planWeek>, { kind: 'replace' }>;
export function replaceWeek(existing: WeeklyRow[], plan: Replacement) {
  return [...existing.filter((row) => row.week !== plan.week), ...plan.incoming];
}

export function importReceipt(action: 'Imported' | 'Replaced', incoming: WeeklyRow[]) {
  const count = incoming.length;
  const missing = incoming.filter((r) => r.cogs === null).map((r) => r.sku);
  const zeros = incoming.filter((r) => r.cogs === 0).length;
  const costs = missing.length
    ? t('Missing net COGS for ') + missing.join(', ') + '.'
    : t('No missing net COGS.');
  return (
    t(action) +
    ' ' +
    count +
    (count === 1 ? t(' row') : t(' rows')) +
    t(' for ') +
    incoming[0].week +
    '. ' +
    costs +
    (zeros ? t(' Measured zero costs: ') + zeros + '.' : '') +
    t(' Your mapping is ready for the next week.')
  );
}
