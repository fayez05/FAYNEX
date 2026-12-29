/* ==================================================
   CART AND WISHLIST
================================================== */

import { z } from "zod";
import { db } from "./db.js";
import { ApiError } from "./errors.js";
import { findVariant, getItemImage, getItemName, getVariantName, MAX_PIECES, withVariants } from "./variants.js";


/* ==================== Data Rules ==================== */

const MAX_QUANTITY = 1000;

const cartItemSchema = z.object({
    id: z.string("errors.productRequired"),
    color: z.string().default(""),
    option: z.string().default(""),
    // 0 removes the product
    quantity: z.int("errors.wrongQuantity").min(0).max(MAX_QUANTITY)
});

export const cartSchema = z.object({
    items: z.array(cartItemSchema, "errors.wrongCart").max(100)
});

export const wishlistSchema = z.object({
    products: z.array(z.object({
        id: z.string("errors.productRequired"),
        // 0 removes the product
        quantity: z.int().min(0).max(1)
    }), "errors.wrongWishlist").max(500)
});


/* ==================== Read ==================== */

export async function getCart(userId) {

    const items = await db.cartItem.findMany({
        where: { userId },
        include: { product: { include: withVariants } },
        orderBy: { id: "asc" }
    });

    return items.map(function ({ product, color, option, quantity }) {
        return {
            id: product.id,
            name: product.name,
            translations: product.translations,
            price: Number((findVariant(product, { color, option }) ?? product).price),
            image: getItemImage(product, color),
            quantity,
            color: color || undefined,
            option: option || undefined
        };
    });
}

export async function getWishlist(userId) {

    const items = await db.wishlistItem.findMany({
        where: { userId },
        select: { product: { select: { id: true, name: true, translations: true } } },
        orderBy: { createdAt: "asc" }
    });

    return items.map(item => item.product);
}


/* ==================== Save ==================== */

// Only the changed products are sent, never the full list. So two open
// pages, or two devices, do not delete the products of each other.

// Changes to one account wait for each other
function changeAccount(userId, change) {
    return db.$transaction(async function (transaction) {
        await transaction.$queryRaw`SELECT 1 FROM "User" WHERE "id" = ${userId} FOR UPDATE`;
        return change(transaction);
    });
}

async function getValidItems(transaction, items) {

    const products = await transaction.product.findMany({
        where: { id: { in: items.map(item => item.id) }, status: "Active" },
        include: withVariants
    });

    return items.flatMap(function (item) {
        const product = products.find(({ id }) => id === item.id);

        // The color and options must be a real variant of the product
        const variant = product && findVariant(product, item);

        return variant ? [{ ...item, stock: variant.stock }] : [];
    });
}

// How many pieces of every product are in the cart: Map { id => quantity }
async function countPieces(transaction, userId) {

    const products = await transaction.cartItem.groupBy({
        by: "productId", where: { userId }, _sum: { quantity: true }
    });

    return new Map(products.map(({ productId, _sum }) => [productId, _sum.quantity]));
}

async function saveItem(transaction, userId, { id, color, option, quantity }) {

    const key = { userId, productId: id, color, option };

    await transaction.cartItem.upsert({
        where: { userId_productId_color_option: key },
        create: { ...key, quantity },
        update: { quantity }
    });
}

// items: [{ product, quantity }]
export function checkPieces(items) {

    const pieces = new Map();

    for (const { product, quantity } of items) {

        const count = (pieces.get(product.id) ?? 0) + quantity;
        pieces.set(product.id, count);

        if (count > MAX_PIECES) {
            throw new ApiError(409, "TOO_MANY_PIECES", "errors.tooManyPieces",
                language => ({ name: getItemName(product, language), count: MAX_PIECES }));
        }
    }
}

const isSameItem = (a, b) => a.productId === b.productId && a.color === b.color && a.option === b.option;

// items: rows of the cart with their product
function checkStock(items) {
    for (const { product, color, option, quantity } of items) {

        const { stock } = findVariant(product, { color, option }) ?? { stock: 0 };

        if (quantity > stock) {
            throw new ApiError(409, "NOT_ENOUGH_STOCK", stock === 0 ? "errors.outOfStock" : "errors.onlyLeft",
                language => ({ name: getVariantName(product, { color, option }, language), stock }));
        }
    }
}

export async function changeCart(userId, items) {

    await changeAccount(userId, async function (transaction) {

        // Removing always works, even if the product is not sold anymore
        for (const { id, color, option } of items.filter(item => item.quantity === 0)) {
            await transaction.cartItem.deleteMany({ where: { userId, productId: id, color, option } });
        }

        const newItems = items.filter(item => item.quantity > 0);

        if ((await getValidItems(transaction, newItems)).length !== newItems.length) {
            throw new ApiError(400, "INVALID_CART", "errors.productGone");
        }

        const oldItems = await transaction.cartItem.findMany({ where: { userId } });
        const oldPieces = await countPieces(transaction, userId);

        for (const item of newItems) {
            await saveItem(transaction, userId, item);
        }

        const savedItems = await transaction.cartItem.findMany({
            where: { userId }, include: { product: { include: withVariants } }
        });
        const pieces = await countPieces(transaction, userId);

        // Only for what grew: a cart from before the limit, or with a product
        // that was sold after it was added, can still get smaller
        checkPieces(savedItems.filter(({ productId: id }) => pieces.get(id) > (oldPieces.get(id) ?? 0)));
        checkStock(savedItems.filter(function (item) {
            return item.quantity > (oldItems.find(oldItem => isSameItem(oldItem, item))?.quantity ?? 0);
        }));
    });

    return getCart(userId);
}

// After login: adds what the guest chose to the saved cart
export async function mergeCart(userId, guestItems) {

    await changeAccount(userId, async function (transaction) {

        // A guest cart can be old: skip the products that were deleted or hidden
        for (const { id, color, option, quantity, stock } of await getValidItems(transaction, guestItems)) {

            const pieces = (await countPieces(transaction, userId)).get(id) ?? 0;

            const savedItem = await transaction.cartItem.findUnique({
                where: { userId_productId_color_option: { userId, productId: id, color, option } }
            });

            const savedQuantity = savedItem?.quantity ?? 0;
            const newPieces = Math.min(quantity, MAX_PIECES - pieces, stock - savedQuantity);

            if (newPieces > 0) {
                await saveItem(transaction, userId, { id, color, option, quantity: savedQuantity + newPieces });
            }
        }
    });

    return getCart(userId);
}

export async function changeWishlist(userId, changes) {

    const getIds = quantity => changes.filter(item => item.quantity === quantity).map(item => item.id);

    await changeAccount(userId, async function (transaction) {

        // Skip the products that were deleted or hidden
        const products = await transaction.product.findMany({
            where: { id: { in: getIds(1) }, status: "Active" },
            select: { id: true }
        });

        await transaction.wishlistItem.deleteMany({ where: { userId, productId: { in: getIds(0) } } });
        await transaction.wishlistItem.createMany({
            data: products.map(({ id }) => ({ userId, productId: id })),
            skipDuplicates: true
        });
    });

    return getWishlist(userId);
}
