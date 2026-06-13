-- Add tax and discount support that already exists in prisma/schema.prisma.
-- The guards make this migration safe for local databases that were partially updated manually.

ALTER TABLE "Admin"
ADD COLUMN IF NOT EXISTS "taxRate" INTEGER;

CREATE TABLE IF NOT EXISTS "Discount" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "percentage" INTEGER,
    "amount" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Discount_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "Order"
ADD COLUMN IF NOT EXISTS "tax" INTEGER,
ADD COLUMN IF NOT EXISTS "discountId" TEXT;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'Order_discountId_fkey'
    ) THEN
        ALTER TABLE "Order"
        ADD CONSTRAINT "Order_discountId_fkey"
        FOREIGN KEY ("discountId") REFERENCES "Discount"("id")
        ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS "Order_status_createdAt_idx" ON "Order"("status", "createdAt");
CREATE INDEX IF NOT EXISTS "Order_discountId_idx" ON "Order"("discountId");
