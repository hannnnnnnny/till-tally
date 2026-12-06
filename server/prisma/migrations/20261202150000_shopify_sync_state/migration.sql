-- CreateEnum
CREATE TYPE "ShopifySyncStatus" AS ENUM ('SUCCEEDED', 'FAILED');

-- AlterTable
ALTER TABLE "shopify_connections" ADD COLUMN     "last_sync_error" VARCHAR(500),
ADD COLUMN     "last_sync_status" "ShopifySyncStatus",
ADD COLUMN     "last_synced_at" TIMESTAMP(3),
ADD COLUMN     "orders_synced_through" TIMESTAMP(3),
ADD COLUMN     "sync_started_at" TIMESTAMP(3);

