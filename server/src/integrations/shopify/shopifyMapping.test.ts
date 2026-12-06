import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { dateInTimeZone, decideOrder, mapVariant, variantSku } from './shopifyMapping';
import { type ShopifyOrderNode, type ShopifyVariantNode } from './shopifyQueries';

function variant(overrides: Partial<ShopifyVariantNode> = {}): ShopifyVariantNode {
  return {
    legacyResourceId: '4401',
    sku: 'TEE-RED-M',
    title: 'Red / M',
    inventoryQuantity: 7,
    product: { title: 'Merino Tee', productType: 'Apparel', vendor: 'Kiwi Knits' },
    inventoryItem: { unitCost: { amount: '18.50' } },
    ...overrides,
  };
}

function order(overrides: Partial<ShopifyOrderNode> = {}): ShopifyOrderNode {
  return {
    id: 'gid://shopify/Order/1001',
    name: '#1001',
    processedAt: '2026-11-30T12:30:00Z',
    createdAt: '2026-11-30T12:00:00Z',
    cancelledAt: null,
    test: false,
    currentTotalPriceSet: { shopMoney: { amount: '84.00' } },
    currentTotalDiscountsSet: { shopMoney: { amount: '6.00' } },
    lineItems: {
      pageInfo: { hasNextPage: false },
      nodes: [
        {
          sku: 'TEE-RED-M',
          name: 'Merino Tee - Red / M',
          currentQuantity: 2,
          originalUnitPriceSet: { shopMoney: { amount: '45.00' } },
          discountedTotalSet: { shopMoney: { amount: '84.00' } },
          variant: { legacyResourceId: '4401' },
        },
        {
          sku: null,
          name: 'Gift wrap',
          currentQuantity: 1,
          originalUnitPriceSet: { shopMoney: { amount: '0' } },
          discountedTotalSet: { shopMoney: { amount: '0' } },
          variant: null,
        },
      ],
    },
    ...overrides,
  };
}

describe('mapVariant', () => {
  it('maps a variant to a TillTally product', () => {
    assert.deepEqual(mapVariant(variant()), {
      sku: 'TEE-RED-M',
      name: 'Merino Tee - Red / M',
      category: 'Apparel',
      vendor: 'Kiwi Knits',
      costPrice: 18.5,
      currentStock: 7,
    });
  });

  it('uses the product title for default variants and a stable key when SKU is blank', () => {
    const mapped = mapVariant(
      variant({ sku: '  ', title: 'Default Title', inventoryItem: { unitCost: null } }),
    );
    assert.equal(mapped.sku, 'shopify-4401');
    assert.equal(mapped.name, 'Merino Tee');
    assert.equal(mapped.costPrice, null);
  });

  it('distinguishes explicit zero cost from absent or invalid cost', () => {
    assert.equal(
      mapVariant(variant({ inventoryItem: { unitCost: { amount: '0' } } })).costPrice,
      0,
    );
    assert.equal(
      mapVariant(variant({ inventoryItem: { unitCost: { amount: '' } } })).costPrice,
      null,
    );
    assert.equal(
      mapVariant(variant({ inventoryItem: { unitCost: { amount: '-1' } } })).costPrice,
      null,
    );
  });

  it('keeps negative stock (oversold) as reported', () => {
    assert.equal(mapVariant(variant({ inventoryQuantity: -2 })).currentStock, -2);
  });
});

describe('variantSku', () => {
  it('returns null when neither SKU nor variant exists', () => {
    assert.equal(variantSku(null, undefined), null);
  });
});

describe('dateInTimeZone', () => {
  it('uses the workspace calendar date', () => {
    assert.equal(dateInTimeZone('2026-11-30T12:30:00Z', 'Pacific/Auckland'), '2026-12-01');
    assert.equal(dateInTimeZone('2026-11-30T12:30:00Z', 'America/Los_Angeles'), '2026-11-30');
  });
});

describe('decideOrder', () => {
  it('maps an order in the workspace time zone and drops custom items without a variant', () => {
    const decision = decideOrder(order(), 'Pacific/Auckland');
    assert.equal(decision.kind, 'upsert');
    if (decision.kind !== 'upsert') return;
    assert.equal(decision.order.orderDate, '2026-12-01');
    assert.equal(decision.order.totalAmount, 84);
    assert.equal(decision.order.discountAmount, 6);
    assert.deepEqual(decision.order.items, [
      { sku: 'TEE-RED-M', quantity: 2, unitPrice: 45, totalPrice: 84 },
    ]);
    assert.equal(decision.order.skippedItems, 1);
    assert.equal(decision.order.truncated, false);
  });

  it('skips test orders and removes cancelled ones', () => {
    assert.deepEqual(decideOrder(order({ test: true }), 'UTC'), { kind: 'skip' });
    assert.deepEqual(decideOrder(order({ cancelledAt: '2026-12-01T00:00:00Z' }), 'UTC'), {
      kind: 'remove',
      shopifyId: 'gid://shopify/Order/1001',
    });
  });
});
