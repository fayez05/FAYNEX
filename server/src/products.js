/* ==================================================
   PRODUCTS
================================================== */

import { db } from "./db.js";
import { ApiError } from "./errors.js";
import { withVariants } from "./variants.js";


/* ==================== Shape for the Website ==================== */

export const productDetails = { category: true, ...withVariants };

// The same fields that js/products.js uses
export function formatProduct(product) {
    return {
        id: product.id,
        name: product.name,
        description: product.description,
        category: product.categoryId,
        categoryName: product.category.name,
        brand: product.brand,
        modelGroup: product.modelGroup,
        modelName: product.modelName,
        sku: product.sku,
        price: Number(product.price),
        originalPrice: Number(product.originalPrice ?? product.price),
        discount: product.discount,
        stock: product.stock,
        status: product.status,
        image: product.image,
        features: product.features,
        translations: product.translations,
        specifications: product.specifications,
        colors: product.colors,
        optionNames: product.optionNames,
        variants: product.variants.map(function ({ color, option, price, originalPrice, stock }) {
            return { color, option, price: Number(price), originalPrice: Number(originalPrice), stock };
        }),
        createdAt: product.createdAt.toISOString().slice(0, 10)
    };
}


// The cost is a secret of the store, so it is only in this one
export function formatAdminProduct(product) {

    const formattedProduct = formatProduct(product);
    const getCost = ({ cost }) => cost === null ? null : Number(cost);

    return {
        ...formattedProduct,
        cost: getCost(product),
        variants: formattedProduct.variants.map(function (variant, index) {
            return { ...variant, cost: getCost(product.variants[index]) };
        })
    };
}


/* ==================== Read Products ==================== */

function findProducts(where) {
    return db.product.findMany({
        where,
        include: productDetails,
        orderBy: { position: "asc" }
    });
}

export async function getProducts() {
    return (await findProducts({ status: "Active" })).map(formatProduct);
}

export async function getAdminProducts() {
    return (await findProducts({})).map(formatAdminProduct);
}

export async function getProduct(id) {

    const product = await db.product.findFirst({
        where: { id, status: "Active" },
        include: productDetails
    });

    if (!product) {
        throw new ApiError(404, "NOT_FOUND", "errors.productNotFound");
    }

    return formatProduct(product);
}
