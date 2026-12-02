-- CreateTable
CREATE TABLE "shopify_connections" (
    "id" TEXT NOT NULL,
    "business_id" TEXT NOT NULL,
    "shop_domain" VARCHAR(255) NOT NULL,
    "shop_name" VARCHAR(255) NOT NULL,
    "shop_currency" VARCHAR(3) NOT NULL,
    "access_token_sealed" TEXT NOT NULL,
    "scopes" TEXT[],
    "connected_by_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "shopify_connections_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "shopify_connections_business_id_key" ON "shopify_connections"("business_id");

-- AddForeignKey
ALTER TABLE "shopify_connections" ADD CONSTRAINT "shopify_connections_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shopify_connections" ADD CONSTRAINT "shopify_connections_connected_by_id_fkey" FOREIGN KEY ("connected_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

