import { amounts } from './brief';
import type { ProductAssessment } from './rules';
import { catalog } from './weekly';

export function stockSheet(assessments: ProductAssessment[]) {
  const week = assessments[0]?.week;
  if (!week) return null;
  const lines = assessments.flatMap(({ current }) => {
    if (!current || current.week !== week) return [];
    const { net, refunds, sales } = amounts(current);
    const { sku, shipped, returned, stock, snapshot } = current;
    return [
      {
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
