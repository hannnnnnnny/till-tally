import { downloadCsv } from './downloadCsv';
import type { StockSheetData } from './stockSheet';

export function decimal(cents: bigint) {
  const value = cents < 0n ? -cents : cents;
  return (
    (cents < 0n ? '-' : '') + String(value / 100n) + '.' + String(value % 100n).padStart(2, '0')
  );
}
export function stockSheetCsv(sheet: StockSheetData) {
  // Only validated catalog codes, dates, numbers and fixed enums leave the browser.
  const header =
    'sku,week_end,shipped,returned,net_units,on_hand,snapshot_date,stock_status,sales_usd,refunds_usd,net_sales_usd,source,source_line,missing_skus';
  return [
    header,
    ...sheet.lines.map((l) =>
      [
        l.sku,
        sheet.week,
        l.shipped,
        l.returned,
        l.netUnits,
        l.stock,
        l.snapshot,
        l.status,
        decimal(l.sales),
        decimal(l.refunds),
        decimal(l.net),
        l.source,
        l.line,
        sheet.missing.join(' '),
      ].join(','),
    ),
    '',
  ].join('\r\n');
}
export function downloadSheet(sheet: StockSheetData) {
  downloadCsv(stockSheetCsv(sheet), 'stock-' + sheet.week + '.csv');
}
