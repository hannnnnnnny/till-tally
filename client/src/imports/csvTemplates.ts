import { type ImportMode } from './types';

function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

// Example rows are dated yesterday and two days ago so an imported template shows up straight
// away in the default 30-day dashboard.
export function buildTemplateCsv(mode: ImportMode, today = new Date()): string {
  const yesterday = isoDate(new Date(today.getTime() - 86_400_000));
  const twoDaysAgo = isoDate(new Date(today.getTime() - 2 * 86_400_000));

  if (mode === 'ORDERS') {
    return [
      'order_number,order_date,channel,total_amount,discount_amount,customer_region,sku,quantity,unit_price,total_price,cost_price',
      `10001,${twoDaysAgo},Shopify,59.80,0.00,Auckland,MUG-001,2,29.90,59.80,11.00`,
      `10002,${yesterday},In-store,24.00,4.00,Wellington,CANDLE-002,1,24.00,24.00,8.50`,
      '',
    ].join('\n');
  }

  return [
    'sku,name,category,vendor,cost_price,current_stock,last_sold_at',
    `MUG-001,Stoneware Mug,Homeware,Local Potter,11.00,24,${twoDaysAgo}`,
    `CANDLE-002,Soy Candle,Homeware,Kauri Goods,8.50,12,${yesterday}`,
    '',
  ].join('\n');
}

export function templateFileName(mode: ImportMode): string {
  return `tilltally-${mode === 'ORDERS' ? 'orders' : 'products'}-template.csv`;
}

export function downloadTemplate(mode: ImportMode): void {
  const blob = new Blob([buildTemplateCsv(mode)], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = templateFileName(mode);
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1_000);
}
