-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "cost" DECIMAL(10,2);

-- AlterTable
ALTER TABLE "OrderItem" ADD COLUMN     "cost" DECIMAL(10,2);

-- The database itself refuses a negative cost
ALTER TABLE "Product" ADD CONSTRAINT "Product_cost_check" CHECK ("cost" >= 0);
