/* ==================================================
   DEFAULT DATA
   The first products and categories. They are read from
   js/default-products.js, so the demo and the database are the same.
================================================== */

import { readFileSync } from "node:fs";
import path from "node:path";
import { runInNewContext } from "node:vm";

const FOLDER = path.resolve(import.meta.dirname, "../../js");
const readScript = file => readFileSync(path.join(FOLDER, file), "utf8");

// The file also fills the page, so it gets a page with nothing to fill
const { products, categories } = runInNewContext(
    // The colors and options get their Arabic from the language file
    readScript("locales/ar.js") + readScript("default-products.js") + readScript("products.js") +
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
        modelGroup: product.modelGroup,
        modelName: product.modelName,
        sku: product.sku,
        price: product.price,
        stock: product.stock,
        status: product.status,
        image: product.image,
        features: [...product.features],
        translations: product.translations,
        colors: [...product.colors],
        optionNames: [...product.optionNames],
        specifications: [...product.specifications],
        createdAt: new Date(product.createdAt)
    };
});

export const defaultVariants = products.flatMap(function (product) {
    return [...product.variants].map(function ({ color, option, price, stock }) {
        return { productId: product.id, color, option, price, originalPrice: price, stock };
    });
});
