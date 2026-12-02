import {
  LINE_ITEMS_PER_ORDER,
  type ShopifyLineItemNode,
  type ShopifyOrderNode,
  type ShopifyVariantNode,
} from './shopifyQueries';

export type SyncedProduct = {
  sku: string;
  name: string;
  category: string | null;
  vendor: string | null;
  costPrice: number;
  currentStock: number;
  hasCost: boolean;
};

export type SyncedOrderItem = {
  sku: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
};

export type SyncedOrder = {
  orderNumber: string;
  orderDate: string;
  totalAmount: number;
  discountAmount: number;
  items: SyncedOrderItem[];
  truncated: boolean;
  skippedItems: number;
};

export type OrderDecision =
  | { kind: 'upsert'; order: SyncedOrder }
  | { kind: 'remove'; orderNumber: string }
  | { kind: 'skip' };

const NAME_LIMIT = 255;

// Variants without a SKU still need a stable key so re-syncs update instead of duplicating.
export function variantSku(sku: string | null, legacyId: string | undefined): string | null {
  const trimmed = sku?.trim();
  if (trimmed) return trimmed.slice(0, 120);
  return legacyId ? `shopify-${legacyId}` : null;
}

function money(value: { shopMoney: { amount: string } } | { amount: string } | null | undefined) {
  const raw = value && ('shopMoney' in value ? value.shopMoney.amount : value.amount);
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? Math.max(0, Math.round(parsed * 100) / 100) : 0;
}

export function mapVariant(node: ShopifyVariantNode): SyncedProduct {
  const variantTitle = node.title.trim();
  const name =
    !variantTitle || variantTitle === 'Default Title'
      ? node.product.title
      : `${node.product.title} - ${variantTitle}`;
  return {
    sku: variantSku(node.sku, node.legacyResourceId) ?? `shopify-${node.legacyResourceId}`,
    name: name.slice(0, NAME_LIMIT),
    category: node.product.productType?.trim() || null,
    vendor: node.product.vendor?.trim() || null,
    costPrice: money(node.inventoryItem?.unitCost),
    currentStock: Math.trunc(node.inventoryQuantity ?? 0),
    hasCost: Boolean(node.inventoryItem?.unitCost),
  };
}

// The calendar date of an instant in the workspace's time zone, so "today" matches the dashboard.
export function dateInTimeZone(iso: string, timeZone: string): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date(iso));
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')}`;
}

function mapLineItem(node: ShopifyLineItemNode): SyncedOrderItem | null {
  const sku = variantSku(node.sku, node.variant?.legacyResourceId);
  if (!sku || node.currentQuantity <= 0) return null;
  return {
    sku,
    quantity: node.currentQuantity,
    unitPrice: money(node.originalUnitPriceSet),
    totalPrice: money(node.discountedTotalSet),
  };
}

export function decideOrder(node: ShopifyOrderNode, timeZone: string): OrderDecision {
  if (node.test) return { kind: 'skip' };
  if (node.cancelledAt) return { kind: 'remove', orderNumber: node.name };

  const items = node.lineItems.nodes.map(mapLineItem);
  const kept = items.filter((item): item is SyncedOrderItem => item !== null);
  return {
    kind: 'upsert',
    order: {
      orderNumber: node.name,
      orderDate: dateInTimeZone(node.processedAt ?? node.createdAt, timeZone),
      totalAmount: money(node.currentTotalPriceSet),
      discountAmount: money(node.currentTotalDiscountsSet),
      items: kept,
      truncated: node.lineItems.pageInfo.hasNextPage,
      skippedItems: items.length - kept.length,
    },
  };
}

export const TRUNCATION_NOTE = `Only the first ${LINE_ITEMS_PER_ORDER} line items were synced`;
