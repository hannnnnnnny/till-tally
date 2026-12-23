import Papa from 'papaparse';
import { fields, readWeek } from './weekly';
import { weeklyPreview } from './weeklyCsv';

// Only bundled CSV text crosses this boundary. The session contributes missing SKU names.
export function sampleSubset(csv: string, week: string, missing: readonly string[]) {
  if (!missing.length) return null;
  const fixture = weeklyPreview(csv);
  if (fixture.headers.join(',') !== fields.join(',')) return null;
  const rows = readWeek(fixture, Object.fromEntries(fields.map((field) => [field, field])));
  const selected = fixture.dataRows.filter(
    (_, index) => rows[index].week === week && missing.includes(rows[index].sku),
  );
  if (selected.length !== missing.length) return null;
  return Papa.unparse([fixture.headers, ...selected]);
}
