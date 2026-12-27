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
export const sourceLabel = (row: WeeklyRow) => row.source ?? 'Session import';
export class WeeklyFieldError extends Error {
  constructor(
    readonly field: WeeklyField,
    message: string,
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
      'Use a real date in YYYY-MM-DD format. Check ' + field + ' on row ' + row + '.',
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
        'Check ' +
          field +
          ' on row ' +
          row +
          '. Enter a nonnegative ' +
          (integer ? 'whole number.' : 'amount.'),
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
          'Cannot preserve exact cents for ' +
            field +
            ' on row ' +
            row +
            '. Check the amount and USD units.',
        );
    }
    return Number(value);
  }
  if (!catalog.includes(values.sku))
    throw new WeeklyFieldError(
      'sku',
      'Unknown synthetic SKU on row ' + row + '. Use a SKU from the sample.',
    );
  const week = date(values.week_end, 'week_end', row);
  if (new Date(week + 'T00:00:00Z').getUTCDay() !== 0)
    throw new WeeklyFieldError('week_end', 'Weeks must end on Sunday. Check row ' + row + '.');
  const lead = values.lead_days ? number('lead_days', true) : null;
  if (lead === 0)
    throw new WeeklyFieldError(
      'lead_days',
      'Lead time must be positive or blank. Check row ' + row + '.',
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
    return { message: 'Duplicate column names. Choose a CSV with unique headers.' };
  const assigned = new Map<string, WeeklyField>();
  for (const field of fields) {
    const column = mapping[field];
    if (!column || !headers.includes(column))
      return { field, message: 'Choose a column for ' + field + '.' };
    const other = assigned.get(column);
    if (other)
      return {
        field,
        message: field + ' shares a column with ' + other + '. Choose a different column.',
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
        throw Error(
          'Incompatible currency on line ' +
            preview.sourceLines[i] +
            '. The synthetic demo accepts USD only. No conversion is available.',
        );
    }
  });
}
export function readWeek(preview: WeeklyPreview, mapping: ColumnMapping) {
  if (!preview.rowsTotal || preview.rowsTotal > 1000)
    throw Error('Choose a CSV with 1–1,000 data rows.');
  const problem = mappingProblem(preview.headers, mapping);
  if (problem)
    throw Error('Map each field to a distinct, uniquely named column. ' + problem.message);
  const indices = fields.map((field) => preview.headers.indexOf(mapping[field]));
  validateCurrency(preview);
  const seen = new Map<string, number>();
  const incoming = preview.dataRows.map((cells, i) => {
    const values = Object.fromEntries(
      fields.map((field, j) => [field, cells[indices[j]] ?? '']),
    ) as Record<(typeof fields)[number], string>;
    const row = readRow(values, preview.sourceLines[i]);
    const key = row.week + '/' + row.sku;
    const first = seen.get(key);
    if (first !== undefined)
      throw Error(
        'Duplicate ' +
          row.sku +
          ' for ' +
          row.week +
          ' in this file on lines ' +
          first +
          ' and ' +
          row.row +
          '. Keep one row for this SKU and week.',
      );
    seen.set(key, row.row);
    return row;
  });
  if (new Set(incoming.map((r) => r.week)).size !== 1)
    throw new WeeklyFieldError('week_end', 'Import one week per file.');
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
  const next = protectedWeeks.includes(week)
    ? 'The two starting sample weeks are read-only. Choose a later week.'
    : 'For additions, include only new SKUs. To correct this week, include exactly the saved SKUs: ' +
      saved.map((r) => r.sku).join(', ') +
      '.';
  throw Error(
    'Duplicate ' +
      row.sku +
      ' for ' +
      week +
      ' on incoming line ' +
      row.row +
      ' matches a saved key from line ' +
      previous.row +
      '. ' +
      next,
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
      append: 'Ready to add',
      unchanged: 'Already loaded · No changes',
      replace: 'Correction · Confirmation required',
    }[plan.kind];
    const count = plan.incoming.length;
    return {
      plan,
      description: [
        title,
        plan.week,
        count + (count === 1 ? ' row' : ' rows'),
        plan.incoming.map((row) => row.sku).join(', '),
      ].join(' · '),
    } as const;
  } catch (error) {
    return {
      error,
      description:
        'Cannot import · ' + (error instanceof Error ? error.message : 'Check the weekly file.'),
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
    ? 'Missing net COGS for ' + missing.join(', ') + '.'
    : 'No missing net COGS.';
  return (
    action +
    ' ' +
    count +
    (count === 1 ? ' row' : ' rows') +
    ' for ' +
    incoming[0].week +
    '. ' +
    costs +
    (zeros ? ' Measured zero costs: ' + zeros + '.' : '') +
    ' Your mapping is ready for the next week.'
  );
}
