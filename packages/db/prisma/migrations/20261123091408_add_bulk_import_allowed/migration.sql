-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "ThemeKey" ADD VALUE 'AURA';
ALTER TYPE "ThemeKey" ADD VALUE 'NOIR';
ALTER TYPE "ThemeKey" ADD VALUE 'VISTA';

-- AlterTable
ALTER TABLE "plan_highlights" ALTER COLUMN "updated_at" DROP DEFAULT;

-- AlterTable
ALTER TABLE "plans" ADD COLUMN     "bulk_import_allowed" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "platform_settings" ALTER COLUMN "updated_at" DROP DEFAULT;

-- AlterTable
ALTER TABLE "review_reports" ALTER COLUMN "updated_at" DROP DEFAULT;

-- AlterTable
ALTER TABLE "store_qr_codes" ALTER COLUMN "updated_at" DROP DEFAULT;
