import { type Prisma } from '@prisma/client';
import { prisma } from '../../db/prisma';
import { advanceProductLastSoldDates } from '../../imports/orderImportService';
import { type OrderDecision, type SyncedOrder, type SyncedProduct } from './shopifyMapping';

const money = (value: number) => value.toFixed(2);
const toDate = (value: string) => new Date(`${value}T00:00:00.000Z`);
const orderKey = (shopDomain: string, shopifyId: string) => `${shopDomain}:${shopifyId}`;

export class ShopifySyncDataError extends Error {}

// Existing products with the same SKU (for example from a CSV import) are updated, not duplicated.
export async function saveProducts(
  businessId: string,
  importJobId: string,
  products: SyncedProduct[],
): Promise<void> {
  await prisma.$transaction(
    products.map(({ costPrice, ...product }) => {
      const fields = { ...product, importJobId };
      const knownCost = costPrice === null ? {} : { costPrice: money(costPrice) };
      return prisma.product.upsert({
        where: { businessId_sku: { businessId, sku: product.sku } },
        create: { businessId, ...fields, ...knownCost },
        update: { ...fields, ...knownCost },
      });
    }),
  );
}

type ProductRef = { id: string; costPrice: Prisma.Decimal | null };

async function productsForOrders(businessId: string, orders: SyncedOrder[]) {
  const skus = [...new Set(orders.flatMap((order) => order.items.map((item) => item.sku)))];
  if (skus.length === 0) return new Map<string, ProductRef>();
  const products = await prisma.product.findMany({
    where: { businessId, sku: { in: skus } },
    select: { id: true, sku: true, costPrice: true },
  });
  return new Map(products.map(({ sku, ...ref }) => [sku, ref]));
}

function itemRows(order: SyncedOrder, products: Map<string, ProductRef>) {
  return order.items.map((item) => {
    const product = products.get(item.sku);
    if (product?.costPrice == null) {
      throw new ShopifySyncDataError(
        `Insufficient cost data for SKU ${item.sku} in order ${order.orderNumber}. Add its cost in Shopify or TillTally and sync again.`,
      );
    }
    return {
      sku: item.sku,
      quantity: item.quantity,
      unitPrice: money(item.unitPrice),
      totalPrice: money(item.totalPrice),
      costPrice: product.costPrice.toFixed(2),
      productId: product.id,
    };
  });
}

async function upsertOrder(
  tx: Prisma.TransactionClient,
  businessId: string,
  importJobId: string,
  order: SyncedOrder,
  products: Map<string, ProductRef>,
  shopDomain: string,
): Promise<void> {
  const shopifyOrderKey = orderKey(shopDomain, order.shopifyId);
  const where = { businessId_shopifyOrderKey: { businessId, shopifyOrderKey } };
  const existing = await tx.order.findUnique({ where, select: { id: true } });
  if (!existing) {
    const csvMatch = await tx.order.findFirst({
      where: {
        businessId,
        channel: 'SHOPIFY',
        orderNumber: order.orderNumber,
        shopifyOrderKey: null,
      },
      select: { id: true },
    });
    if (csvMatch) {
      throw new ShopifySyncDataError(
        `Shopify order ${order.orderNumber} already exists as a CSV import. Reconcile it before syncing to avoid double counting.`,
      );
    }
  }

  const fields = {
    orderNumber: order.orderNumber,
    importJobId,
    orderDate: toDate(order.orderDate),
    channel: 'SHOPIFY' as const,
    totalAmount: money(order.totalAmount),
    discountAmount: money(order.discountAmount),
  };
  const saved = await tx.order.upsert({
    where,
    create: { businessId, shopifyOrderKey, ...fields },
    update: fields,
    select: { id: true },
  });
  // Line items are replaced wholesale so edits and refunds in Shopify are reflected exactly.
  await tx.orderItem.deleteMany({ where: { orderId: saved.id } });
  const rows = itemRows(order, products).map((row) => ({ ...row, orderId: saved.id }));
  if (rows.length > 0) await tx.orderItem.createMany({ data: rows });
}

function latestSales(orders: SyncedOrder[], products: Map<string, ProductRef>) {
  const latest = new Map<string, Date>();
  for (const order of orders) {
    const date = toDate(order.orderDate);
    for (const item of order.items) {
      const id = products.get(item.sku)?.id;
      const current = id ? latest.get(id) : undefined;
      if (id && (!current || date > current)) latest.set(id, date);
    }
  }
  return latest;
}

export async function saveOrders(
  businessId: string,
  importJobId: string,
  decisions: OrderDecision[],
  shopDomain: string,
): Promise<{ saved: number; removed: number }> {
  const upserts = decisions.flatMap((d) => (d.kind === 'upsert' ? [d.order] : []));
  const removals = decisions.flatMap((d) =>
    d.kind === 'remove' ? [orderKey(shopDomain, d.shopifyId)] : [],
  );
  const products = await productsForOrders(businessId, upserts);

  return prisma.$transaction(async (tx) => {
    const { count: removed } = await tx.order.deleteMany({
      where: { businessId, channel: 'SHOPIFY', shopifyOrderKey: { in: removals } },
    });
    for (const order of upserts) {
      await upsertOrder(tx, businessId, importJobId, order, products, shopDomain);
    }
    await advanceProductLastSoldDates(tx, businessId, latestSales(upserts, products));
    return { saved: upserts.length, removed };
  });
}
