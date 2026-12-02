import { ImportStatus, ImportType, type PrismaClient } from '@prisma/client';
import { generateWeeklyReport } from '../reports/weeklyReportService';
import { buildDemoDataset, lastCompleteWeekStart, type DemoDataset } from './demoDataset';

export type DemoLoadSummary = { products: number; orders: number };

async function createImportJob(
  db: PrismaClient,
  businessId: string,
  fileName: string,
  importType: ImportType,
  rows: number,
  createdAt: Date,
): Promise<string> {
  const job = await db.importJob.create({
    data: {
      businessId,
      fileName,
      importType,
      status: ImportStatus.COMPLETED,
      rowsTotal: rows,
      rowsImported: rows,
      rowsFailed: 0,
      createdAt,
    },
  });
  return job.id;
}

async function loadProducts(db: PrismaClient, businessId: string, dataset: DemoDataset, now: Date) {
  const importJobId = await createImportJob(
    db,
    businessId,
    'sample-products.csv',
    ImportType.PRODUCTS,
    dataset.products.length,
    new Date(now.getTime() - 60_000),
  );
  const productIdsBySku = new Map<string, string>();

  for (const product of dataset.products) {
    const created = await db.product.create({ data: { businessId, importJobId, ...product } });
    productIdsBySku.set(created.sku, created.id);
  }
  return productIdsBySku;
}

async function loadOrders(
  db: PrismaClient,
  businessId: string,
  dataset: DemoDataset,
  productIdsBySku: Map<string, string>,
  now: Date,
) {
  const importJobId = await createImportJob(
    db,
    businessId,
    'sample-orders.csv',
    ImportType.ORDERS,
    dataset.orders.length,
    now,
  );

  for (const { items, ...order } of dataset.orders) {
    await db.order.create({
      data: {
        businessId,
        importJobId,
        ...order,
        items: {
          create: items.map((item) => ({
            ...item,
            productId: productIdsBySku.get(item.sku) ?? null,
          })),
        },
      },
    });
  }
}

async function loadSnapshots(
  db: PrismaClient,
  dataset: DemoDataset,
  productIdsBySku: Map<string, string>,
) {
  await db.inventorySnapshot.createMany({
    data: dataset.snapshots.flatMap(({ sku, stockQuantity, snapshotDate }) => {
      const productId = productIdsBySku.get(sku);
      return productId ? [{ productId, stockQuantity, snapshotDate }] : [];
    }),
  });
}

// Fills an empty workspace with the 12-week demo dataset (used by the seed and by "Try sample data").
export async function loadDemoData(
  db: PrismaClient,
  businessId: string,
  now = new Date(),
): Promise<DemoLoadSummary> {
  const dataset = buildDemoDataset(now);
  const productIdsBySku = await loadProducts(db, businessId, dataset, now);

  await loadOrders(db, businessId, dataset, productIdsBySku, now);
  await loadSnapshots(db, dataset, productIdsBySku);
  await generateWeeklyReport(businessId, { weekStart: lastCompleteWeekStart(now) }, db);

  return { products: dataset.products.length, orders: dataset.orders.length };
}
