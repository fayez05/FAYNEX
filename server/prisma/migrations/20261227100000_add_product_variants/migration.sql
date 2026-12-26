-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "optionNames" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- CreateTable
CREATE TABLE "ProductVariant" (
    "id" SERIAL NOT NULL,
    "productId" TEXT NOT NULL,
    "color" TEXT NOT NULL DEFAULT '',
    "option" TEXT NOT NULL DEFAULT '',
    "price" DECIMAL(10,2) NOT NULL,
    "originalPrice" DECIMAL(10,2) NOT NULL,
    "cost" DECIMAL(10,2),
    "stock" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ProductVariant_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ProductVariant_productId_color_option_key" ON "ProductVariant"("productId", "color", "option");

-- AddForeignKey
ALTER TABLE "ProductVariant" ADD CONSTRAINT "ProductVariant_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- The database itself refuses negative numbers
ALTER TABLE "ProductVariant" ADD CONSTRAINT "ProductVariant_stock_check" CHECK ("stock" >= 0);
ALTER TABLE "ProductVariant" ADD CONSTRAINT "ProductVariant_price_check" CHECK ("price" >= 0);
ALTER TABLE "ProductVariant" ADD CONSTRAINT "ProductVariant_cost_check" CHECK ("cost" >= 0);

-- Every color with every storage size becomes a variant with the same price
-- as before. The stock is divided between them, so the total stays the same.
-- A bigger size costs more, in the same ratio as its price.
INSERT INTO "ProductVariant" ("productId", "color", "option", "price", "originalPrice", "cost", "stock")
SELECT
    "id", "color", "size", "variantPrice", "variantPrice" + "offer",
    ROUND("cost" * ("variantPrice" + "offer") / NULLIF("price" + "offer", 0), 2),
    "stock" / "count" + CASE WHEN "number" <= "stock" % "count" THEN 1 ELSE 0 END
FROM (
    SELECT
        p."id", p."price", p."cost", p."stock",
        COALESCE(c."value"->>'name', '') AS "color",
        COALESCE(s."value"->>'size', '') AS "size",
        COALESCE((s."value"->>'price')::DECIMAL(10,2), p."price") AS "variantPrice",
        COALESCE(p."originalPrice", p."price") - p."price" AS "offer",
        COUNT(*) OVER (PARTITION BY p."id") AS "count",
        ROW_NUMBER() OVER (PARTITION BY p."id" ORDER BY c."position", s."position") AS "number"
    FROM "Product" p
    LEFT JOIN LATERAL jsonb_array_elements(p."colors") WITH ORDINALITY AS c("value", "position") ON true
    LEFT JOIN LATERAL jsonb_array_elements(p."storage") WITH ORDINALITY AS s("value", "position") ON true
    WHERE jsonb_array_length(p."colors") > 0 OR jsonb_array_length(p."storage") > 0
) AS "variants"
ORDER BY "id", "number";

UPDATE "Product" SET "optionNames" = ARRAY['Storage'] WHERE jsonb_array_length("storage") > 0;

-- The shop shows the lowest price
UPDATE "Product" p SET "price" = v."price", "originalPrice" = v."originalPrice", "cost" = v."cost"
FROM (
    SELECT DISTINCT ON ("productId") * FROM "ProductVariant" ORDER BY "productId", "price", "id"
) AS v
WHERE v."productId" = p."id";

-- AlterTable
ALTER TABLE "Product" DROP COLUMN "storage";

-- The chosen options are not only the storage anymore
ALTER TABLE "CartItem" RENAME COLUMN "storage" TO "option";
ALTER INDEX "CartItem_userId_productId_color_storage_key" RENAME TO "CartItem_userId_productId_color_option_key";
ALTER TABLE "OrderItem" RENAME COLUMN "storage" TO "option";
