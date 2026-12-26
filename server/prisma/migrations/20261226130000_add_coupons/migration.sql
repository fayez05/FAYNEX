-- CreateTable
CREATE TABLE "Coupon" (
    "code" TEXT NOT NULL,
    "percent" INTEGER NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "usesPerCustomer" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Coupon_pkey" PRIMARY KEY ("code")
);

ALTER TABLE "Coupon" ADD CONSTRAINT "Coupon_percent_check" CHECK ("percent" BETWEEN 1 AND 90);
ALTER TABLE "Coupon" ADD CONSTRAINT "Coupon_usesPerCustomer_check" CHECK ("usesPerCustomer" >= 1);

-- This one was inside the code. It is added only once, so it does not
-- come back after the admin deletes it.
INSERT INTO "Coupon" ("code", "percent") VALUES ('FAYNEX10', 10);
