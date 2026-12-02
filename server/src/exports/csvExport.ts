import { stringify } from 'csv-stringify/sync';
import { strToU8, zipSync } from 'fflate';

export type CsvCell = string | number | boolean | Date | null | undefined;

// Spreadsheet apps execute cells starting with these characters as formulas, so exported
// user data (e.g. a product named "=HYPERLINK(...)") is prefixed with an apostrophe.
const FORMULA_PREFIX = /^[=+\-@\t\r]/;

export function neutralizeFormula(value: string): string {
  return FORMULA_PREFIX.test(value) ? `'${value}` : value;
}

function toCellText(value: CsvCell): string {
  if (value === null || value === undefined) return '';
  if (value instanceof Date) return value.toISOString();
  if (typeof value === 'string') return neutralizeFormula(value);
  return String(value);
}

export function toCsv(header: string[], rows: CsvCell[][]): string {
  return stringify([header, ...rows.map((row) => row.map(toCellText))], {
    record_delimiter: '\n',
  });
}

export function buildZip(files: Record<string, string>): Uint8Array {
  return zipSync(
    Object.fromEntries(Object.entries(files).map(([name, text]) => [name, strToU8(text)])),
    { level: 6 },
  );
}
