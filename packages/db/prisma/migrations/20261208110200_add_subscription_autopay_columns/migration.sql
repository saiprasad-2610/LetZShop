-- AlterTable: Add missing Razorpay Autopay fields from schema.prisma
ALTER TABLE "plans"
  ADD COLUMN IF NOT EXISTS "razorpay_plan_id" TEXT;

-- AlterTable: Add Autopay subscription lifecycle fields
ALTER TABLE "subscriptions"
  ADD COLUMN IF NOT EXISTS "razorpay_subscription_id" TEXT,
  ADD COLUMN IF NOT EXISTS "razorpay_customer_id" TEXT,
  ADD COLUMN IF NOT EXISTS "autopay_enabled" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "mandate_status" TEXT,
  ADD COLUMN IF NOT EXISTS "next_billing_at" TIMESTAMP(3);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "subscriptions_razorpay_subscription_id_key"
  ON "subscriptions"("razorpay_subscription_id");
