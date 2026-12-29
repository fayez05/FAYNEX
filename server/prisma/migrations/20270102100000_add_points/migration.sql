-- CreateEnum
CREATE TYPE "PointsChangeType" AS ENUM ('Earned', 'TakenBack', 'Used', 'Returned', 'Admin');

-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "pointsDiscount" DECIMAL(10,2) NOT NULL DEFAULT 0,
ADD COLUMN     "pointsEarned" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "pointsUsed" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "PointsChange" (
    "id" SERIAL NOT NULL,
    "userId" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "type" "PointsChangeType" NOT NULL,
    "orderId" INTEGER,
    "reason" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PointsChange_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PointsSettings" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "isActive" BOOLEAN NOT NULL,
    "pointsPerDinar" INTEGER NOT NULL,
    "pointsForDinar" INTEGER NOT NULL,

    CONSTRAINT "PointsSettings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PointsChange_userId_idx" ON "PointsChange"("userId");

-- AddForeignKey
ALTER TABLE "PointsChange" ADD CONSTRAINT "PointsChange_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PointsChange" ADD CONSTRAINT "PointsChange_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;


ALTER TABLE "Order" ADD CONSTRAINT "Order_points_check"
    CHECK ("pointsUsed" >= 0 AND "pointsEarned" >= 0 AND "pointsDiscount" >= 0);
ALTER TABLE "PointsChange" ADD CONSTRAINT "PointsChange_amount_check" CHECK ("amount" <> 0);
ALTER TABLE "PointsSettings" ADD CONSTRAINT "PointsSettings_values_check"
    CHECK ("id" = 1 AND "pointsPerDinar" >= 1 AND "pointsForDinar" >= 1);
