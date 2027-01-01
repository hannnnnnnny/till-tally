import { amounts } from './brief';
import type { ProductAssessment } from './rules';
import { catalog } from './weekly';

export const stockNotes = {
  missing_count: 'Verify missing count',
  undated: 'Verify count date',
  other_date: 'Count from another date',
  zero: 'Zero on hand · check inbound',
  below_lead: 'Estimated cover below lead time · check delivery',
  unknown_cover: 'Dated count · cover comparison unavailable',
  counted: 'Week-end count',
};
function status({ current, findings }: ProductAssessment): keyof typeof stockNotes {
  if (!current || current.stock === null) return 'missing_count';
  if (!current.snapshot) return 'undated';
  if (current.snapshot !== current.week) return 'other_date';
  if (current.stock === 0) return 'zero';
  const cover = findings.find((f) => f.rule === 'Stock cover');
  if (cover?.severity === 'red') return 'below_lead';
  return cover?.severity === 'normal' ? 'counted' : 'unknown_cover';
}
export function stockSheet(assessments: ProductAssessment[]) {
  const week = assessments[0]?.week;
  if (!week) return null;
  const lines = assessments.flatMap((assessment) => {
    const { current } = assessment;
    if (!current || current.week !== week) return [];
    const { net, refunds, sales } = amounts(current);
    const { sku, shipped, returned, stock, snapshot } = current;
    return [
      {
        status: status(assessment),
        sku,
        shipped,
        returned,
        stock,
        snapshot,
        net,
        refunds,
        sales,
        netUnits: BigInt(shipped) - BigInt(returned),
        source: current.source ?? 'Session import',
        line: current.row,
      },
    ];
  });
  if (!lines.length) return null;
  return {
    week,
    lines,
    missing: catalog.filter((sku) => !lines.some((line) => line.sku === sku)),
    netUnits: lines.reduce((total, item) => total + item.netUnits, 0n),
    net: lines.reduce((total, item) => total + item.net, 0n),
  };
}
export type StockSheetData = NonNullable<ReturnType<typeof stockSheet>>;
