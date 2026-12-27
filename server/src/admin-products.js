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
import { formatAdminProduct, productDetails } from "./products.js";
import { getProductSummary, OPTION_SEPARATOR } from "./variants.js";


/* ==================== Data Rules ==================== */

// A file of the images folder, or an uploaded image
export const imageRule = z.string("Please choose an image.")
    .regex(/^([\w-][\w. -]*|\/uploads\/[\w-]+)$/, "Please choose an image.").max(200);

const requiredText = (message, maxLength) => z.string(message).trim().min(1, message).max(maxLength);

// The product and every variant have these
const saleFields = {
    // The price before the discount
    originalPrice: z.number("Please enter a valid price.").min(0.01, "Please enter a valid price.").max(1000000),
    cost: z.number("Please enter a valid cost price.").min(0).max(1000000).nullable().default(null),
    stock: z.int("Please enter a valid stock.").min(0).max(1000000),
    // The stock the admin saw in the form
    previousStock: z.int().min(0).optional()
};

const variantSchema = z.object({
    color: z.string().max(50).default(""),
    option: z.string().max(200).default(""),
    ...saleFields
});

const isUnique = values => new Set(values).size === values.length;

// Every variant needs a color of the product, and a value for each option
function hasRightVariants({ colors, optionNames, variants }) {

    if (colors.length === 0 && optionNames.length === 0) {
        return variants.length === 0;
    }

    const colorNames = colors.length > 0 ? colors.map(color => color.name) : [""];

    return variants.length > 0
        && isUnique(variants.map(({ color, option }) => JSON.stringify([color, option])))
        && variants.every(function ({ color, option }) {

            const values = option === "" ? [] : option.split(OPTION_SEPARATOR);

            return colorNames.includes(color)
                && values.length === optionNames.length
                && values.every(value => value !== "" && value === value.trim());
        });
}

export const productSchema = z.object({
    name: requiredText("Please enter the product name.", 200),
    category: requiredText("Please choose a category.", 100),
    brand: z.string().trim().max(100).default(""),
    discount: z.int().min(0).max(90, "The discount cannot be more than 90%.").default(0),
    // Not used when there are variants
    ...saleFields,
    sku: z.string().trim().max(100).default(""),
    status: z.enum(["Active", "Hidden"]),
    description: requiredText("Please enter the product description.", 5000),
    image: imageRule,
    colors: z.array(z.object({
        name: requiredText("Please choose a color.", 50),
        image: imageRule
    })).max(20).default([])
        .refine(colors => isUnique(colors.map(color => color.name)), "Every color needs a different name."),
    specifications: z.array(z.object({
        name: requiredText("Please enter the name of the specification.", 50),
        value: requiredText("Please enter the value of the specification.", 200)
    })).max(30).default([])
        .refine(list => isUnique(list.map(item => item.name)), "Every specification needs a different name."),
    optionNames: z.array(requiredText("Please enter the name of the option.", 50)).max(3).default([])
        .refine(isUnique, "Every option needs a different name."),
    variants: z.array(variantSchema).max(100, "A product can have up to 100 combinations.").default([])
}).refine(hasRightVariants, "Please check the options of the product.");


/* ==================== Helpers ==================== */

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

// Customers can buy while the form is open. Save the difference the
// admin made, so those orders are not lost.
function getNewStock({ stock, previousStock }, savedStock) {
    return Math.max(0, savedStock + stock - (previousStock ?? savedStock));
}

function getNewVariants({ variants, discount }, oldVariants = []) {
    return variants.map(function (variant) {

        const { color, option, cost } = variant;
        const { originalPrice, price } = getPrices({ ...variant, discount });
        const oldVariant = oldVariants.find(item => item.color === color && item.option === option);
        const stock = oldVariant ? getNewStock(variant, oldVariant.stock) : variant.stock;

        return { color, option, originalPrice, price, cost, stock };
    });
}

// The fields that are saved the same way when adding and editing
function getProductData({ category, stock, previousStock, sku, variants, ...product }) {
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

    const product = await transaction.product.findUnique({ where: { id }, include: productDetails });

    if (!product) {
        throw new ApiError(404, "NOT_FOUND", "This product does not exist.");
    }

    return product;
}


/* ==================== Add, Edit, Delete ==================== */

export function addProduct(adminId, form) {
    return saveProduct(async function (transaction) {

        const id = await createProductId(transaction, form.name);
        const variants = getNewVariants(form);

        const product = await transaction.product.create({
            data: {
                ...getProductData(form),
                id,
                stock: form.stock,
                ...(variants.length > 0 && getProductSummary(variants)),
                variants: { create: variants },
                sku: form.sku || `SKU-${Date.now().toString().slice(-8)}`
            },
            include: productDetails
        });

        await saveToAuditLog(transaction, adminId, "product.add", id, { name: { from: null, to: form.name } });

        return product;
    });
}

export function editProduct(adminId, id, form) {
    return saveProduct(async function (transaction) {

        const oldProduct = await lockProduct(transaction, id);
        const variants = getNewVariants(form, oldProduct.variants);

        const product = await transaction.product.update({
            where: { id },
            data: {
                ...getProductData(form),
                stock: getNewStock(form, oldProduct.stock),
                ...(variants.length > 0 && getProductSummary(variants)),
                variants: { deleteMany: {}, create: variants },
                sku: form.sku || oldProduct.sku
            },
            include: productDetails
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

            // Every variant gets the same percent
            for (const variant of oldProduct.variants) {
                await transaction.productVariant.update({
                    where: { id: variant.id },
                    data: { price: getPrices({ originalPrice: variant.originalPrice, discount }).price }
                });
            }

            const product = await transaction.product.update({
                where: { id },
                data: getPrices({ originalPrice: oldProduct.originalPrice ?? oldProduct.price, discount }),
                include: productDetails
            });

            await saveToAuditLog(transaction, adminId, "product.offer", id,
                getChanges(formatAdminProduct(oldProduct), formatAdminProduct(product)));

            products.push(formatAdminProduct(product));
        }

        return products;

    // Many products need more than the normal 5 seconds
    }, { timeout: 30000 });
}
