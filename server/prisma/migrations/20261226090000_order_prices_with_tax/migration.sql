-- Prices in an order now include the 16% tax, like the prices in the store.
-- Changes the old orders to match. Their tax and total stay the same.
UPDATE "OrderItem" SET "price" = ROUND("price" * 1.16, 2);

UPDATE "Order" SET
    "discount" = ROUND("discount" * 1.16, 2),
    "subtotal" = "total" - "shipping" + ROUND("discount" * 1.16, 2);
