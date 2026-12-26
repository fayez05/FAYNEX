/* ==================================================
   ADMIN PRODUCTS
   Add, edit, and delete products from the dashboard.
================================================== */

import { Prisma } from "@prisma/client";
import { z } from "zod";
import { getChanges, saveToAuditLog } from "./audit-log.js";
import { db } from "./db.js";
import { ApiError } from "./errors.js";
import { toCents } from "./prices.js";
import { formatAdminProduct } from "./products.js";


/* ==================== Data Rules ==================== */

// A file of the images folder, or an uploaded image
const imageRule = z.string("Please choose an image.")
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

// "Galaxy S26 Ultra" -> "galaxy-s26-ultra"
async function createProductId(transaction, name) {

    const baseId = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || "product";

    const products = await transaction.product.findMany({
        where: { id: { startsWith: baseId } },
        select: { id: true }
    });

    const usedIds = products.map(product => product.id);

    let productId = baseId;
    let number = 2;

    while (usedIds.includes(productId)) {
        productId = `${baseId}-${number}`;
        number++;
    }

    return productId;
}

// The fields that are saved the same way when adding and editing
function getProductData({ category, stock, previousStock, sku, ...product }) {

    const originalPrice = toCents(product.originalPrice);
    const price = Math.round(originalPrice * (100 - product.discount) / 100);

    return {
        ...product,
        categoryId: category,
        originalPrice: originalPrice / 100,
        price: price / 100
    };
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

        // Every storage size keeps its extra price
        const priceChange = toCents(data.price) - toCents(oldProduct.price);

        const storage = oldProduct.storage.map(function ({ size, price }) {
            return { size, price: Math.max(1, toCents(price) + priceChange) / 100 };
        });

        const product = await transaction.product.update({
            where: { id },
            data: {
                ...data,
                storage,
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
