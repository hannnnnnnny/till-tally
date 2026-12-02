-- AlterEnum
ALTER TYPE "UserTokenPurpose" ADD VALUE 'EMAIL_CHANGE';

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "pending_email" TEXT;

