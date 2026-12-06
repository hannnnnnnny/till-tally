// Page sizes keep each query under Shopify's 1,000-point single-query cost limit.
export const VARIANTS_PAGE_SIZE = 100;
export const ORDERS_PAGE_SIZE = 10;
export const LINE_ITEMS_PER_ORDER = 40;

type Money = { shopMoney: { amount: string } } | null;
type PageInfo = { hasNextPage: boolean; endCursor: string | null };

export type ShopifyVariantNode = {
  legacyResourceId: string;
  sku: string | null;
  title: string;
  inventoryQuantity: number | null;
  product: { title: string; productType: string | null; vendor: string | null };
  inventoryItem: { unitCost: { amount: string } | null } | null;
};

export type ShopifyLineItemNode = {
  sku: string | null;
  name: string;
  currentQuantity: number;
  originalUnitPriceSet: Money;
  discountedTotalSet: Money;
  variant: { legacyResourceId: string } | null;
};

export type ShopifyOrderNode = {
  id: string;
  name: string;
  processedAt: string | null;
  createdAt: string;
  cancelledAt: string | null;
  test: boolean;
  currentTotalPriceSet: Money;
  currentTotalDiscountsSet: Money;
  lineItems: { pageInfo: { hasNextPage: boolean }; nodes: ShopifyLineItemNode[] };
};

export type VariantsPage = {
  productVariants: { pageInfo: PageInfo; nodes: ShopifyVariantNode[] };
};

export type OrdersPage = {
  orders: { pageInfo: PageInfo; nodes: ShopifyOrderNode[] };
};

export const VARIANTS_QUERY = `query TillTallyVariants($cursor: String) {
  productVariants(first: ${VARIANTS_PAGE_SIZE}, after: $cursor) {
    pageInfo { hasNextPage endCursor }
    nodes {
      legacyResourceId sku title inventoryQuantity
      product { title productType vendor }
      inventoryItem { unitCost { amount } }
    }
  }
}`;

export const ORDERS_QUERY = `query TillTallyOrders($cursor: String, $query: String) {
  orders(first: ${ORDERS_PAGE_SIZE}, after: $cursor, query: $query, sortKey: UPDATED_AT) {
    pageInfo { hasNextPage endCursor }
    nodes {
      id name processedAt createdAt cancelledAt test
      currentTotalPriceSet { shopMoney { amount } }
      currentTotalDiscountsSet { shopMoney { amount } }
      lineItems(first: ${LINE_ITEMS_PER_ORDER}) {
        pageInfo { hasNextPage }
        nodes {
          sku name currentQuantity
          originalUnitPriceSet { shopMoney { amount } }
          discountedTotalSet { shopMoney { amount } }
          variant { legacyResourceId }
        }
      }
    }
  }
}`;

// Orders changed since the last sync (with overlap); the first sync takes everything Shopify allows.
export function ordersSearch(since: Date | null): string | null {
  return since ? `updated_at:>='${since.toISOString()}'` : null;
}
