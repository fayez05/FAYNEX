-- AlterTable
ALTER TABLE "User" ADD COLUMN     "image" TEXT NOT NULL DEFAULT '';

-- The orders of a deleted account stay, without a customer
ALTER TABLE "Order" ALTER COLUMN "userId" DROP NOT NULL;
