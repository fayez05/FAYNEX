/* ==================================================
   CART AND WISHLIST
================================================== */

import { z } from "zod";
import { db } from "./db.js";
import { ApiError } from "./errors.js";


/* ==================== Data Rules ==================== */

const MAX_QUANTITY = 1000;

const cartItemSchema = z.object({
    id: z.string("Please choose a product."),
    color: z.string().default(""),
    storage: z.string().default(""),
    // 0 removes the product
    quantity: z.int("The quantity is not valid.").min(0).max(MAX_QUANTITY)
});

export const cartSchema = z.object({
    items: z.array(cartItemSchema, "The cart is not valid.").max(100)
});

export const wishlistSchema = z.object({
    products: z.array(z.object({
        id: z.string("Please choose a product."),
        // 0 removes the product
        quantity: z.int().min(0).max(1)
    }), "The wishlist is not valid.").max(500)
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
        where: { id: { in: items.map(item => item.id) }, status: "Active" }
    });

    return items.filter(function (item) {
        const product = products.find(({ id }) => id === item.id);

        return product && hasOptions(product, item);
    });
}

// getQuantity: gets the saved quantity, and returns the new one
async function saveItem(transaction, userId, { id, color, storage }, getQuantity) {

    const key = { userId, productId: id, color, storage };
    const where = { userId_productId_color_storage: key };
    const savedItem = await transaction.cartItem.findUnique({ where });
    const quantity = Math.min(MAX_QUANTITY, getQuantity(savedItem?.quantity ?? 0));

    await transaction.cartItem.upsert({
        where,
        create: { ...key, quantity },
        update: { quantity }
    });
}

export async function changeCart(userId, items) {

    await changeAccount(userId, async function (transaction) {

        // Removing always works, even if the product is not sold anymore
        for (const { id, color, storage } of items.filter(item => item.quantity === 0)) {
            await transaction.cartItem.deleteMany({ where: { userId, productId: id, color, storage } });
        }

        const newItems = items.filter(item => item.quantity > 0);

        if ((await getValidItems(transaction, newItems)).length !== newItems.length) {
            throw new ApiError(400, "INVALID_CART", "This product is not available anymore.");
        }

        for (const item of newItems) {
            await saveItem(transaction, userId, item, () => item.quantity);
        }
    });

    return getCart(userId);
}

// After login: adds what the guest chose to the saved cart
export async function mergeCart(userId, guestItems) {

    await changeAccount(userId, async function (transaction) {

        // A guest cart can be old: skip the products that were deleted or hidden
        for (const item of await getValidItems(transaction, guestItems)) {
            if (item.quantity > 0) {
                await saveItem(transaction, userId, item, saved => saved + item.quantity);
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
