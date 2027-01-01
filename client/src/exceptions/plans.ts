import { selectSnapshot } from './inventorySnapshot';
import { LocalizedError, t } from '../i18n';
import type { SnapshotFile } from './inventorySnapshot';
export function proposedCounts(file: SnapshotFile, location: string) {
  return file.rows
    .filter((x) => x.location === location)
    .map((row) => {
      const raw = row.target ?? '';
      const valid = /^-?\d+$/.test(raw) && Number.isSafeInteger(Number(raw));
      const target = valid ? Number(raw) : null;
      const original = Number(row.onHand);
      return {
        sku: row.sku,
        line: row.line,
        original,
        target,
        invalid: !valid && raw !== '',
        difference: target === null ? null : BigInt(target) - BigInt(original),
      };
    });
}
export function followUp(
  original: SnapshotFile,
  location: string,
  date: string,
  later: SnapshotFile,
  laterDate: string,
) {
  // Validate both selected rosters before comparing. Never pick a duplicate or a nearby location.
  selectSnapshot(original, location, date);
  const rows = selectSnapshot(later, location, laterDate);
  if (laterDate < date)
    throw new LocalizedError(() => t('The follow-up date cannot precede the original date.'));
  const targets = proposedCounts(original, location).filter((x) => x.target !== null);
  return targets.map((x) => {
    const observed = rows.find((y) => y.sku === x.sku);
    const outcome: 'missing' | 'match' | 'unchanged' | 'other' = !observed
      ? 'missing'
      : observed.onHand === x.target
        ? 'match'
        : observed.onHand === x.original
          ? 'unchanged'
          : 'other';
    return {
      ...x,
      observed,
      outcome,
      remaining: observed ? BigInt(observed.onHand) - BigInt(x.target!) : null,
    };
  });
}
