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
