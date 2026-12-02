-- AlterTable
ALTER TABLE "businesses" ADD COLUMN     "currency" VARCHAR(3) NOT NULL DEFAULT 'NZD',
ADD COLUMN     "timezone" VARCHAR(64) NOT NULL DEFAULT 'Pacific/Auckland';

