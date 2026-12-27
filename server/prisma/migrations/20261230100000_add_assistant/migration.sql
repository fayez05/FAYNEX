-- AlterTable
ALTER TABLE "User" ADD COLUMN     "assistantConfirmedAt" TIMESTAMP(3),
ADD COLUMN     "assistantDay" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "assistantMessages" INTEGER NOT NULL DEFAULT 0;

