/* ==================================================
   DEFAULT DATA
   The first products and categories. They are read from
   js/products.js, so the demo and the database are the same.
================================================== */

import { readFileSync } from "node:fs";
import path from "node:path";
import { runInNewContext } from "node:vm";

const PRODUCTS_FILE = path.resolve(import.meta.dirname, "../../js/products.js");

// The file also fills the page, so it gets a page with nothing to fill
const { products, categories } = runInNewContext(
    readFileSync(PRODUCTS_FILE, "utf8") +
    "\n({ products: FAYNEX_PRODUCTS.map(completeProductData), categories: DEFAULT_CATEGORIES });",
    { SERVER_DATA: null, document: { querySelectorAll: () => [] } }
);


/* ==================== Shape for the Database ==================== */

export const defaultCategories = categories.map(function (category, index) {
    return { ...category, position: index + 1 };
});

export const defaultProducts = products.map(function (product) {
    return {
        id: product.id,
        name: product.name,
        description: product.description,
        categoryId: product.category,
        brand: product.brand,
        sku: product.sku,
        price: product.price,
        stock: product.stock,
        status: product.status,
        image: product.image,
        features: [...product.features],
        colors: [...product.colors],
        storage: [...product.storage].map(function (size) {
            return { size, price: product.storagePrices?.[size] ?? product.price };
        }),
        createdAt: new Date(product.createdAt)
    };
});
