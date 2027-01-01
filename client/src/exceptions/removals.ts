import { decimal } from './stockSheetCsv';
import { LocalizedError, t } from '../i18n';
import { catalog } from './weekly';
import { parseGuestCsv } from './weeklyCsv';

const columns = [
  'event_ref',
  'date_utc',
  'sku',
  'location',
  'reason',
  'on_hand_change',
  'unit_cost_usd',
];
export const reasons = ['damaged', 'donation', 'promotion'] as const;
type Reason = (typeof reasons)[number];
export function readRemovals(text: string) {
  const { headers, dataRows, sourceLines } = parseGuestCsv(text, 'inventory');
  if (headers.length !== columns.length || !columns.every((c) => headers.includes(c)))
    throw new LocalizedError(() => t('Use exactly the removal sample headers.'));
  const seen = new Set<string>();
  const places = new Map<string, string>();
  return dataRows.map((cells, index) => {
    const line = sourceLines[index];
    const [ref, date, sku, location, reason, change, cost] = columns.map(
      (k) => cells[headers.indexOf(k)],
    );
    function invalid(key: string): never {
      throw new LocalizedError(() => t('Line') + ' ' + line + ' · ' + t(key));
    }
    if (!/^EX-[0-9]{1,12}$/.test(ref)) invalid('Use EX- followed by 1–12 digits.');
    if (seen.has(ref)) invalid('Repeated event reference. Check for a duplicate.');
    seen.add(ref);
    const time = new Date(date + 'T00:00:00Z');
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !Number.isFinite(time.valueOf()) ||
      time.toISOString().slice(0, 10) !== date
    )
      invalid('Check the UTC date (YYYY-MM-DD).');
    if (!catalog.includes(sku)) invalid('Use a sample SKU.');
    if (!/^Demo [A-Za-z0-9]+(?: [A-Za-z0-9]+)*$/.test(location))
      invalid('Use a sample site such as Demo North.');
    if (places.has(location.toLowerCase()) && places.get(location.toLowerCase()) !== location)
      invalid('Ambiguous site names. Check capitalization.');
    places.set(location.toLowerCase(), location);
    if (!reasons.some((r) => r === reason)) invalid('Use damaged, donation or promotion.');
    if (!/^-\d+$/.test(change) || !Number.isSafeInteger(Number(change)) || Number(change) >= 0)
      invalid('Use a negative whole on-hand change.');
    if (cost && !/^\d{1,12}(?:\.\d{1,2})?$/.test(cost))
      invalid('Use a nonnegative USD unit cost with up to two decimals or leave blank.');
    const [whole, fraction = ''] = cost.split('.');
    const unit = cost ? BigInt(whole) * 100n + BigInt(fraction.padEnd(2, '0')) : null;
    return {
      ref,
      date,
      sku,
      location,
      reason: reason as Reason,
      units: -BigInt(change),
      unit,
      line,
    };
  });
}
export type Removal = ReturnType<typeof readRemovals>[number];
export function reviewRemovals(rows: Removal[], end: string, location = '', reason = '') {
  const start = new Date(Date.parse(end + 'T00:00:00Z') - 6 * 86400000).toISOString().slice(0, 10);
  const inWeek = rows.filter((x) => x.date >= start && x.date <= end);
  const selected = inWeek.filter(
    (x) => (!location || x.location === location) && (!reason || x.reason === reason),
  );
  const missing = selected.filter((x) => x.unit === null);
  const cost =
    !selected.length || missing.length
      ? null
      : selected.reduce((total, x) => total + x.units * x.unit!, 0n);
  return {
    start,
    selected,
    missing,
    cost,
    units: selected.reduce((total, x) => total + x.units, 0n),
    scope: inWeek.length,
  };
}
export function removalCsv(rows: Removal[], week: string) {
  return [
    'week_end,event_ref,date_utc,sku,location,reason,on_hand_change,unit_cost_usd,cost_usd,source_line',
    ...rows.map((x) =>
      [
        week,
        x.ref,
        x.date,
        x.sku,
        x.location,
        x.reason,
        -x.units,
        x.unit === null ? '' : decimal(x.unit),
        x.unit === null ? '' : decimal(x.units * x.unit),
        x.line,
      ].join(','),
    ),
    '',
  ].join('\r\n');
}
