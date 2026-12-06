-- Missing upstream cost is unknown, not zero.
ALTER TABLE "products" ALTER COLUMN "cost_price" DROP NOT NULL;

-- Existing non-API imports keep their original uniqueness guarantee.
ALTER TABLE "orders" ADD COLUMN "shopify_order_key" TEXT;
CREATE UNIQUE INDEX "orders_business_id_order_number_csv_key"
    ON "orders"("business_id", "order_number") WHERE "shopify_order_key" IS NULL;
CREATE UNIQUE INDEX "orders_business_id_shopify_order_key_key"
    ON "orders"("business_id", "shopify_order_key");
DROP INDEX "orders_business_id_order_number_key";
