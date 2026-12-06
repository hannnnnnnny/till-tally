import { prisma } from '../db/prisma';
import { buildZip, toCsv } from './csvExport';

const dateOnly = (value: Date | null) => (value ? value.toISOString().slice(0, 10) : null);

async function productFiles(businessId: string) {
  const products = await prisma.product.findMany({
    where: { businessId },
    orderBy: { sku: 'asc' },
    include: { snapshots: { orderBy: { snapshotDate: 'asc' } } },
  });

  return {
    'products.csv': toCsv(
      ['sku', 'name', 'category', 'vendor', 'cost_price', 'current_stock', 'last_sold_at'],
      products.map((p) => [
        p.sku,
        p.name,
        p.category,
        p.vendor,
        p.costPrice?.toString() ?? '',
        p.currentStock,
        dateOnly(p.lastSoldAt),
      ]),
    ),
    'inventory_snapshots.csv': toCsv(
      ['sku', 'stock_quantity', 'snapshot_date'],
      products.flatMap((p) =>
        p.snapshots.map((s) => [p.sku, s.stockQuantity, dateOnly(s.snapshotDate)]),
      ),
    ),
  };
}

async function orderFiles(businessId: string) {
  const orders = await prisma.order.findMany({
    where: { businessId },
    orderBy: [{ orderDate: 'asc' }, { orderNumber: 'asc' }],
    include: { items: true },
  });

  return {
    'orders.csv': toCsv(
      [
        'order_number',
        'order_date',
        'channel',
        'total_amount',
        'discount_amount',
        'customer_region',
      ],
      orders.map((o) => [
        o.orderNumber,
        dateOnly(o.orderDate),
        o.channel,
        o.totalAmount.toString(),
        o.discountAmount.toString(),
        o.customerRegion,
      ]),
    ),
    'order_items.csv': toCsv(
      ['order_number', 'sku', 'quantity', 'unit_price', 'total_price', 'cost_price'],
      orders.flatMap((o) =>
        o.items.map((i) => [
          o.orderNumber,
          i.sku,
          i.quantity,
          i.unitPrice.toString(),
          i.totalPrice.toString(),
          i.costPrice.toString(),
        ]),
      ),
    ),
  };
}

async function historyFiles(businessId: string) {
  const [jobs, reports] = await Promise.all([
    prisma.importJob.findMany({ where: { businessId }, orderBy: { createdAt: 'asc' } }),
    prisma.weeklyReport.findMany({ where: { businessId }, orderBy: { weekStart: 'asc' } }),
  ]);

  return {
    'import_history.csv': toCsv(
      [
        'file_name',
        'import_type',
        'status',
        'rows_total',
        'rows_imported',
        'rows_failed',
        'created_at',
      ],
      jobs.map((j) => [
        j.fileName,
        j.importType,
        j.status,
        j.rowsTotal,
        j.rowsImported,
        j.rowsFailed,
        j.createdAt,
      ]),
    ),
    'weekly_reports.csv': toCsv(
      [
        'week_start',
        'week_end',
        'summary',
        'sales_change_percent',
        'top_category',
        'low_stock_count',
        'slow_mover_count',
      ],
      reports.map((r) => [
        dateOnly(r.weekStart),
        dateOnly(r.weekEnd),
        r.summary,
        r.salesChangePercent?.toString() ?? null,
        r.topCategory,
        r.lowStockCount,
        r.slowMoverCount,
      ]),
    ),
  };
}

function readme(businessName: string, exportedAt: Date): string {
  return [
    `TillTally export for "${businessName}"`,
    `Exported at ${exportedAt.toISOString()}`,
    '',
    'products.csv and orders.csv + order_items.csv use the same columns as the import',
    'templates, so they can be imported into another TillTally workspace.',
    'Values that start with = + - or @ are prefixed with an apostrophe so spreadsheets',
    'do not run them as formulas.',
    '',
  ].join('\n');
}

// Everything the workspace owns, as CSV files in one ZIP. All queries are scoped by businessId.
export async function buildWorkspaceExport(
  businessId: string,
  businessName: string,
): Promise<Uint8Array> {
  const [products, orders, history] = await Promise.all([
    productFiles(businessId),
    orderFiles(businessId),
    historyFiles(businessId),
  ]);

  return buildZip({
    'README.txt': readme(businessName, new Date()),
    ...products,
    ...orders,
    ...history,
  });
}

export function exportFileName(businessName: string, date = new Date()): string {
  const slug =
    businessName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'workspace';
  return `tilltally-${slug.slice(0, 40)}-${date.toISOString().slice(0, 10)}.zip`;
}
