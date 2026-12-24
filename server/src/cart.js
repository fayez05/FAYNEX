/* ==================================================
   CART AND WISHLIST
================================================== */

import { z } from "zod";
import { db } from "./db.js";
import { ApiError } from "./errors.js";


/* ==================== Data Rules ==================== */

export const cartItemSchema = z.object({
    id: z.string("Please choose a product."),
    color: z.string().default(""),
    storage: z.string().default(""),
    quantity: z.int("The quantity is not valid.").min(1).max(1000)
});

export const cartSchema = z.object({
    items: z.array(cartItemSchema, "The cart is not valid.").max(100)
});

export const wishlistSchema = z.object({
    productIds: z.array(z.string(), "The wishlist is not valid.").max(500)
});


/* ==================== Product Options ==================== */

export function getOptionPrice(product, storage) {
    const option = product.storage.find(item => item.size === storage);

    return Number(option?.price ?? product.price);
}

// The color and storage must be real options of the product
export function hasOptions(product, { color, storage }) {
    const colors = product.colors.map(item => item.name);
    const sizes = product.storage.map(item => item.size);

    return (colors.length ? colors.includes(color) : color === "")
        && (sizes.length ? sizes.includes(storage) : storage === "");
}


/* ==================== Read ==================== */

export async function getCart(userId) {

    const items = await db.cartItem.findMany({
        where: { userId },
        include: { product: true },
        orderBy: { id: "asc" }
    });

    return items.map(function ({ product, color, storage, quantity }) {
        return {
            id: product.id,
            name: product.name,
            price: getOptionPrice(product, storage),
            image: product.colors.find(item => item.name === color)?.image ?? product.image,
            quantity,
            color: color || undefined,
            storage: storage || undefined
        };
    });
}

export async function getWishlist(userId) {

    const items = await db.wishlistItem.findMany({
        where: { userId },
        select: { product: { select: { id: true, name: true } } },
        orderBy: { createdAt: "asc" }
    });

    return items.map(item => item.product);
}


/* ==================== Save ==================== */

// Changes to one account wait for each other, so two open
// pages cannot mix their carts
function changeAccount(userId, change) {
    return db.$transaction(async function (transaction) {
        await transaction.$queryRaw`SELECT 1 FROM "User" WHERE "id" = ${userId} FOR UPDATE`;
        return change(transaction);
    });
}

// The same product and options are one row
function joinSameItems(items) {

    const joined = new Map();

    items.forEach(function (item) {
        const key = JSON.stringify([item.id, item.color, item.storage]);
        const sameItem = joined.get(key);

        if (sameItem) {
            sameItem.quantity += item.quantity;
        } else {
            joined.set(key, { ...item });
        }
    });

    return [...joined.values()];
}

async function replaceCart(transaction, userId, items) {
    await transaction.cartItem.deleteMany({ where: { userId } });
    await transaction.cartItem.createMany({
        data: joinSameItems(items).map(function ({ id, ...item }) {
            return { ...item, productId: id, userId };
        })
    });
}

async function getValidItems(transaction, items) {

    const products = await transaction.product.findMany({
        where: { id: { in: items.map(item => item.id) } }
    });

    return items.filter(function (item) {
        const product = products.find(({ id }) => id === item.id);

        return product && hasOptions(product, item);
    });
}

export async function saveCart(userId, items) {

    await changeAccount(userId, async function (transaction) {

        const validItems = await getValidItems(transaction, items);

        if (validItems.length !== items.length) {
            throw new ApiError(400, "INVALID_CART", "A product in the cart is not available anymore.");
        }

        await replaceCart(transaction, userId, items);
    });

    return getCart(userId);
}

// After login: adds what the guest chose to the saved cart
export async function mergeCart(userId, guestItems) {

    await changeAccount(userId, async function (transaction) {

        const savedItems = await transaction.cartItem.findMany({
            where: { userId },
            orderBy: { id: "asc" }
        });

        const oldItems = savedItems.map(function ({ productId, color, storage, quantity }) {
            return { id: productId, color, storage, quantity };
        });

        // A guest cart can be old: skip the products that were deleted
        const newItems = await getValidItems(transaction, guestItems);

        await replaceCart(transaction, userId, [...oldItems, ...newItems]);
    });

    return getCart(userId);
}

export async function saveWishlist(userId, productIds) {

    await changeAccount(userId, async function (transaction) {

        const products = await transaction.product.findMany({
            where: { id: { in: productIds } },
            select: { id: true }
        });

        const ids = products.map(product => product.id);

        await transaction.wishlistItem.deleteMany({ where: { userId, productId: { notIn: ids } } });
        await transaction.wishlistItem.createMany({
            data: ids.map(productId => ({ userId, productId })),
            skipDuplicates: true
        });
    });

    return getWishlist(userId);
}
