/* ==================================================
   ADMIN PRODUCTS
   Add, edit, and delete products from the dashboard.
================================================== */

import { Prisma } from "@prisma/client";
import { z } from "zod";
import { getChanges, saveToAuditLog } from "./audit-log.js";
import { db } from "./db.js";
import { ApiError } from "./errors.js";
import { createId } from "./ids.js";
import { toCents } from "./prices.js";
import { formatAdminProduct } from "./products.js";


/* ==================== Data Rules ==================== */

// A file of the images folder, or an uploaded image
export const imageRule = z.string("Please choose an image.")
    .regex(/^([\w-][\w. -]*|\/uploads\/[\w-]+)$/, "Please choose an image.").max(200);

const requiredText = (message, maxLength) => z.string(message).trim().min(1, message).max(maxLength);

export const productSchema = z.object({
    name: requiredText("Please enter the product name.", 200),
    category: requiredText("Please choose a category.", 100),
    brand: z.string().trim().max(100).default(""),
    // The price before the discount
    originalPrice: z.number("Please enter a valid price.").min(0.01, "Please enter a valid price.").max(1000000),
    discount: z.int().min(0).max(90, "The discount cannot be more than 90%.").default(0),
    cost: z.number("Please enter a valid cost price.").min(0).max(1000000).nullable().default(null),
    stock: z.int("Please enter a valid stock.").min(0).max(1000000),
    // The stock the admin saw in the form
    previousStock: z.int().min(0).optional(),
    sku: z.string().trim().max(100).default(""),
    status: z.enum(["Active", "Hidden"]),
    description: requiredText("Please enter the product description.", 5000),
    image: imageRule,
    colors: z.array(z.object({
        name: requiredText("Please choose a color.", 50),
        image: imageRule
    })).max(20).default([])
});


/* ==================== Helpers ==================== */

const includeCategory = { category: true };

async function createProductId(transaction, name) {

    const products = await transaction.product.findMany({ select: { id: true } });

    return createId(name, "product", products.map(product => product.id));
}

function getPrices({ originalPrice, discount }) {

    const originalCents = toCents(originalPrice);

    return {
        originalPrice: originalCents / 100,
        discount,
        price: Math.round(originalCents * (100 - discount) / 100) / 100
    };
}

// Every storage size keeps its extra price
function getStorage(oldProduct, newPrice) {

    const priceChange = toCents(newPrice) - toCents(oldProduct.price);

    return oldProduct.storage.map(function ({ size, price }) {
        return { size, price: Math.max(1, toCents(price) + priceChange) / 100 };
    });
}

// The fields that are saved the same way when adding and editing
function getProductData({ category, stock, previousStock, sku, ...product }) {
    return { ...product, ...getPrices(product), categoryId: category };
}

// The database checks the SKU and the category
async function saveProduct(save) {
    try {
        return formatAdminProduct(await db.$transaction(save));
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError) {
            if (error.code === "P2002") {
                throw new ApiError(409, "PRODUCT_USED", "Another product already has this SKU.");
            }

            if (error.code === "P2003") {
                throw new ApiError(400, "INVALID_CATEGORY", "Please choose a category.");
            }
        }

        throw error;
    }
}

async function lockProduct(transaction, id) {

    await transaction.$queryRaw`SELECT 1 FROM "Product" WHERE "id" = ${id} FOR UPDATE`;

    const product = await transaction.product.findUnique({ where: { id }, include: includeCategory });

    if (!product) {
        throw new ApiError(404, "NOT_FOUND", "This product does not exist.");
    }

    return product;
}


/* ==================== Add, Edit, Delete ==================== */

export function addProduct(adminId, form) {
    return saveProduct(async function (transaction) {

        const id = await createProductId(transaction, form.name);

        const product = await transaction.product.create({
            data: {
                ...getProductData(form),
                id,
                stock: form.stock,
                sku: form.sku || `SKU-${Date.now().toString().slice(-8)}`
            },
            include: includeCategory
        });

        await saveToAuditLog(transaction, adminId, "product.add", id, { name: { from: null, to: form.name } });

        return product;
    });
}

export function editProduct(adminId, id, form) {
    return saveProduct(async function (transaction) {

        const oldProduct = await lockProduct(transaction, id);
        const data = getProductData(form);

        // Customers can buy while the form is open. Save the difference the
        // admin made, so those orders are not lost.
        const stockChange = form.stock - (form.previousStock ?? oldProduct.stock);

        const product = await transaction.product.update({
            where: { id },
            data: {
                ...data,
                storage: getStorage(oldProduct, data.price),
                stock: Math.max(0, oldProduct.stock + stockChange),
                sku: form.sku || oldProduct.sku
            },
            include: includeCategory
        });

        await saveToAuditLog(transaction, adminId, "product.edit", id,
            getChanges(formatAdminProduct(oldProduct), formatAdminProduct(product)));

        return product;
    });
}

// Old orders keep a copy of the product
export async function deleteProduct(adminId, id) {
    await db.$transaction(async function (transaction) {

        const { name } = await lockProduct(transaction, id);

        await transaction.product.delete({ where: { id } });
        await saveToAuditLog(transaction, adminId, "product.delete", id, { name: { from: name, to: null } });
    });
}


/* ==================== Offers ==================== */

// discount: 0 ends the offer and returns the original prices
export const offerSchema = z.object({
    productIds: z.array(z.string().max(200)).min(1, "Please choose at least one product.").max(500),
    discount: z.int("Enter a discount from 1% to 90%.")
        .min(0, "Enter a discount from 1% to 90%.").max(90, "Enter a discount from 1% to 90%.")
});

// All the products change together, or nothing changes
export function saveOffer(adminId, { productIds, discount }) {
    return db.$transaction(async function (transaction) {

        const products = [];

        // Always the same order, so two changes never wait for each other
        for (const id of [...new Set(productIds)].sort()) {

            const oldProduct = await lockProduct(transaction, id);
            const prices = getPrices({ originalPrice: oldProduct.originalPrice ?? oldProduct.price, discount });

            const product = await transaction.product.update({
                where: { id },
                data: { ...prices, storage: getStorage(oldProduct, prices.price) },
                include: includeCategory
            });

            await saveToAuditLog(transaction, adminId, "product.offer", id,
                getChanges(formatAdminProduct(oldProduct), formatAdminProduct(product)));

            products.push(formatAdminProduct(product));
        }

        return products;

    // Many products need more than the normal 5 seconds
    }, { timeout: 30000 });
}
