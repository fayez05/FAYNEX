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
import { findVariant, getProductSummary, getVariantName, OPTION_SEPARATOR } from "./variants.js";


/* ==================== Data Rules ==================== */

// A file of the images folder, or an uploaded image
export const imageRule = z.string("errors.imageRequired")
    .regex(/^([\w-][\w. -]*|\/uploads\/[\w-]+)$/, "errors.imageRequired").max(200);

const requiredText = (message, maxLength) => z.string(message).trim().min(1, message).max(maxLength);

// The product and every variant have these
const saleFields = {
    // The price before the discount
    originalPrice: z.number("errors.wrongPrice").min(0.01, "errors.wrongPrice").max(1000000),
    cost: z.number("errors.wrongCost").min(0).max(1000000).nullable().default(null),
    stock: z.int("errors.wrongStock").min(0).max(1000000),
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

// The words of the product that customers see, and the store has no
// other place for their translation
function getWords({ colors, optionNames, variants, specifications }) {
    return [...new Set([
        ...colors.map(color => color.name),
        ...optionNames,
        ...variants.flatMap(variant => variant.option.split(OPTION_SEPARATOR)),
        ...specifications.flatMap(({ name, value }) => [name, value])
    ])].filter(Boolean);
}

function hasAllWords(product) {
    const { words } = product.translations.ar;

    return getWords(product).every(word => Object.hasOwn(words, word) && words[word] !== "");
}

// "Pro" of "iPhone 17": both or nothing, and the name in both languages
function hasRightModel({ modelGroup, modelName, translations }) {
    return Boolean(modelGroup) === Boolean(modelName)
        && Boolean(modelName) === Boolean(translations.ar.modelName);
}

const hasSameFeatures = ({ features, translations }) => features.length === translations.ar.features.length;

const featuresRule = z.array(requiredText("errors.featuresNotSame", 200)).max(30).default([]);

export const productSchema = z.object({
    name: requiredText("errors.productNameRequired", 200),
    category: requiredText("errors.categoryRequired", 100),
    brand: z.string().trim().max(100).default(""),
    modelGroup: z.string().trim().max(100).default(""),
    modelName: z.string().trim().max(50).default(""),
    discount: z.int().min(0).max(90, "errors.discountTooBig").default(0),
    // Not used when there are variants
    ...saleFields,
    sku: z.string().trim().max(100).default(""),
    status: z.enum(["Active", "Hidden"]),
    description: requiredText("errors.descriptionRequired", 5000),
    image: imageRule,

    features: featuresRule,

    translations: z.object({
        ar: z.object({
            name: requiredText("errors.arabicRequired", 200),
            description: requiredText("errors.arabicRequired", 5000),
            features: featuresRule,
            modelName: z.string().trim().max(50).optional(),
            words: z.record(z.string().max(200), z.string().trim().max(200)).default({})
        }, "errors.arabicRequired")
    }, "errors.arabicRequired"),

    colors: z.array(z.object({
        name: requiredText("errors.colorRequired", 50),
        image: imageRule
    })).max(20).default([])
        .refine(colors => isUnique(colors.map(color => color.name)), "errors.sameColor"),
    specifications: z.array(z.object({
        name: requiredText("errors.specificationNameRequired", 50),
        value: requiredText("errors.specificationValueRequired", 200)
    })).max(30).default([])
        .refine(list => isUnique(list.map(item => item.name)), "errors.sameSpecification"),
    optionNames: z.array(requiredText("errors.optionNameRequired", 50)).max(3).default([])
        .refine(isUnique, "errors.sameOption"),
    variants: z.array(variantSchema).max(100, "errors.tooManyVariants").default([]),
    // The admin knows that an open order has one of the removed options
    canRemoveOrdered: z.boolean().default(false)
}).refine(hasRightVariants, "errors.wrongOptions")
    .refine(hasSameFeatures, "errors.featuresNotSame")
    .refine(hasRightModel, "errors.modelRequired")
    .refine(hasAllWords, "errors.wordsRequired");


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
function getProductData({
    category, stock, previousStock, sku, variants, canRemoveOrdered, translations, ...product
}) {

    const { words, ...translation } = translations.ar;
    // Only the words that this product still uses
    const usedWords = getWords({ ...product, variants }).map(word => [word, words[word]]);

    return {
        ...product,
        ...getPrices(product),
        translations: { ar: { ...translation, words: Object.fromEntries(usedWords) } },
        categoryId: category
    };
}

// The database checks the SKU and the category
async function saveProduct(save) {
    try {
        return formatAdminProduct(await db.$transaction(save));
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError) {
            if (error.code === "P2002") {
                throw new ApiError(409, "PRODUCT_USED", "errors.usedSku");
            }

            if (error.code === "P2003") {
                throw new ApiError(400, "INVALID_CATEGORY", "errors.categoryRequired");
            }
        }

        throw error;
    }
}

async function lockProduct(transaction, id) {

    await transaction.$queryRaw`SELECT 1 FROM "Product" WHERE "id" = ${id} FOR UPDATE`;

    const product = await transaction.product.findUnique({ where: { id }, include: productDetails });

    if (!product) {
        throw new ApiError(404, "NOT_FOUND", "errors.productNotFound");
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

// If the customer cancels, the pieces of a removed option have no stock to
// go back to. js/admin-add-product.js asks the admin, and sends again.
async function checkRemovedOptions(transaction, oldProduct, variants) {

    const items = await transaction.orderItem.findMany({
        where: { productId: oldProduct.id, order: { status: { in: ["Pending", "Processing", "Shipped"] } } }
    });

    const item = items.find(item => findVariant(oldProduct, item) && !findVariant({ ...oldProduct, variants }, item));

    if (item) {
        throw new ApiError(409, "OPTION_ORDERED", "errors.optionOrdered",
            language => ({ name: getVariantName(oldProduct, item, language), number: `FYN-${item.orderId}` }));
    }
}

export function editProduct(adminId, id, form) {
    return saveProduct(async function (transaction) {

        const oldProduct = await lockProduct(transaction, id);
        const variants = getNewVariants(form, oldProduct.variants);

        if (!form.canRemoveOrdered) {
            await checkRemovedOptions(transaction, oldProduct, variants);
        }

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
    productIds: z.array(z.string().max(200)).min(1, "errors.productsRequired").max(500),
    discount: z.int("errors.wrongDiscount")
        .min(0, "errors.wrongDiscount").max(90, "errors.wrongDiscount")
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
