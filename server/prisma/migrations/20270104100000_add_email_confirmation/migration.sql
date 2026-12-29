-- AlterTable
ALTER TABLE "User" ADD COLUMN "emailConfirmedAt" TIMESTAMP(3),
ADD COLUMN "emailTokenHash" TEXT;

-- The accounts from before do not need to confirm anything
UPDATE "User" SET "emailConfirmedAt" = "createdAt";

-- AlterTable
ALTER TABLE "Subscriber" ADD COLUMN "leaveToken" TEXT NOT NULL DEFAULT gen_random_uuid();

-- CreateIndex
CREATE UNIQUE INDEX "User_emailTokenHash_key" ON "User"("emailTokenHash");

-- CreateIndex
CREATE UNIQUE INDEX "Subscriber_leaveToken_key" ON "Subscriber"("leaveToken");
