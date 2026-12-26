/* ==================================================
   PRODUCTS
================================================== */

import { db } from "./db.js";
import { ApiError } from "./errors.js";


/* ==================== Shape for the Website ==================== */

// The same fields that js/products.js uses
export function formatProduct(product) {
    return {
        id: product.id,
        name: product.name,
        description: product.description,
        category: product.categoryId,
        categoryName: product.category.name,
        brand: product.brand,
        sku: product.sku,
        price: Number(product.price),
        originalPrice: Number(product.originalPrice ?? product.price),
        discount: product.discount,
        stock: product.stock,
        status: product.status,
        image: product.image,
        features: product.features,
        colors: product.colors,
        storage: product.storage.map(option => option.size),
        storagePrices: Object.fromEntries(
            product.storage.map(option => [option.size, option.price])
        ),
        createdAt: product.createdAt.toISOString().slice(0, 10)
    };
}


// The cost is a secret of the store, so it is only in this one
export function formatAdminProduct(product) {
    return {
        ...formatProduct(product),
        cost: product.cost === null ? null : Number(product.cost)
    };
}


/* ==================== Read Products ==================== */

function findProducts(where) {
    return db.product.findMany({
        where,
        include: { category: true },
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
        include: { category: true }
    });

    if (!product) {
        throw new ApiError(404, "NOT_FOUND", "This product does not exist.");
    }

    return formatProduct(product);
}

export function getCategories() {
    return db.category.findMany({
        select: { id: true, name: true, icon: true },
        orderBy: { position: "asc" }
    });
}
