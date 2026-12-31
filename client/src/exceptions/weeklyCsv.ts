import { t, LocalizedError } from '../i18n';
import Papa from 'papaparse';
import { checkPreview } from './importLimits';

export type WeeklyPreview = ReturnType<typeof weeklyPreview>;

// Papa accepts literal quotes in unquoted fields. Reject these ambiguous records
// even in extra columns so a malformed export cannot appear to be verified.
function hasBareQuote(record: string, delimiter: string) {
  let quoted = false;
  for (let i = 0; i < record.length; i++) {
    if (record[i] !== '"') continue;
    if (quoted && record[i + 1] === '"') {
      i++;
      continue;
    }
    if (!quoted && i > 0 && record[i - 1] !== delimiter) return true;
    quoted = !quoted;
  }
  return false;
}

// Count physical lines consumed by the parser before removing empty records.
export function weeklyPreview(input: string) {
  return parseGuestCsv(input, 'weekly');
}

export function parseGuestCsv(input: string, kind: 'inventory' | 'weekly') {
  const text = input.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const headers: string[] = [];
  const dataRows: string[][] = [];
  const sourceLines: number[] = [];
  let cursor = 0;
  let line = 1;
  Papa.parse<string[]>(text, {
    newline: '\n',
    step({ data, meta, errors }) {
      const start = line;
      const record = text.slice(cursor, meta.cursor);
      line += (record.match(/\n/g) ?? []).length;
      cursor = meta.cursor;
      const error = errors.find((e) => e.type !== 'Delimiter');
      if (error || hasBareQuote(record, meta.delimiter)) {
        const reason = () =>
          error?.code === 'MissingQuotes' ? t('Unclosed quoted field') : t('Invalid CSV quoting');
        throw new LocalizedError(
          () =>
            reason() +
            t(' in the record starting on line ') +
            start +
            t('. Close quoted fields and double any quotes inside them.'),
        );
      }
      const cells = data.map((value) => value.trim());
      if (!record.trim()) return;
      if (!headers.length) {
        if (!cells.some(Boolean))
          throw new LocalizedError(
            () =>
              (kind === 'inventory'
                ? t('Missing inventory CSV headers on line ')
                : t('Missing weekly CSV headers on line ')) +
              start +
              '.',
          );
        cells.forEach((cell, i) => headers.push(cell || 'Column ' + (i + 1)));
        return;
      }
      if (cells.length !== headers.length)
        throw new LocalizedError(
          () =>
            t('Line ') +
            start +
            t(' has ') +
            cells.length +
            t(' columns. Expected ') +
            headers.length +
            t(' from the header.'),
        );
      sourceLines.push(start);
      dataRows.push(cells);
    },
  });
  if (!headers.length) throw new LocalizedError(() => t('CSV file is empty'));
  const preview = { headers, dataRows, sourceLines, rowsTotal: dataRows.length };
  checkPreview(preview);
  return preview;
}
