/* ==================================================
   ORDERS
================================================== */

import { z } from "zod";
import { getOptionPrice, hasOptions } from "./cart.js";
import { getActiveCoupon } from "./coupons.js";
import { db } from "./db.js";
import { ApiError } from "./errors.js";
import { addTax, calculateTotals, toCents } from "./prices.js";
import { emailRule, profileSchema } from "./users.js";


/* ==================== Data Rules ==================== */

const GOVERNORATES = [
    "Amman", "Irbid", "Zarqa", "Aqaba", "Madaba", "Karak",
    "Mafraq", "Jerash", "Ajloun", "Tafilah", "Ma'an", "Balqa"
];

const optionalText = z.string().trim().max(100).default("");

export const orderSchema = z.object({
    customer: profileSchema.extend({ email: emailRule }),
    shippingAddress: z.object({
        country: z.literal("Jordan"),
        governorate: z.enum(GOVERNORATES, "Please choose a governorate."),
        streetAddress: z.string().trim().min(1, "Please enter your street address.").max(200),
        apartment: optionalText,
        zipCode: optionalText
    }),
    paymentMethod: z.enum(["Card", "CashOnDelivery"], "Please choose a payment method."),
    coupon: z.string().trim().toUpperCase().default(""),
    // What the customer saw, to stop if a price changed since then
    expectedTotal: z.number()
});


/* ==================== Shape for the Website ==================== */

const PAYMENT_NAMES = { Card: "Credit / Debit Card", CashOnDelivery: "Cash on Delivery" };

export const orderDetails = { items: { orderBy: { id: "asc" } } };

export function formatOrder(order) {
    return {
        orderNumber: `FYN-${order.id}`,
        orderDate: order.createdAt,
        userId: order.userId,
        customer: {
            firstName: order.firstName,
            lastName: order.lastName,
            email: order.email,
            phone: order.phone
        },
        shippingAddress: {
            country: order.country,
            governorate: order.governorate,
            streetAddress: order.streetAddress,
            apartment: order.apartment,
            zipCode: order.zipCode
        },
        paymentMethod: PAYMENT_NAMES[order.paymentMethod],
        products: order.items.map(function (item) {
            return {
                id: item.productId,
                name: item.name,
                image: item.image,
                color: item.color || undefined,
                storage: item.storage || undefined,
                price: Number(item.price),
                quantity: item.quantity
            };
        }),
        subtotal: Number(order.subtotal),
        discount: Number(order.discount),
        shipping: Number(order.shipping),
        tax: Number(order.tax),
        total: Number(order.total),
        status: order.status,
        cancelledAt: order.cancelledAt
    };
}

// The cost of every product is only for the dashboard
export function formatAdminOrder(order) {

    const formattedOrder = formatOrder(order);

    formattedOrder.products.forEach(function (product, index) {
        const { cost } = order.items[index];
        product.cost = cost === null ? null : Number(cost);
    });

    return formattedOrder;
}

// "FYN-12" -> 12
function getOrderId(orderNumber) {

    const id = Number(/^FYN-(\d{1,9})$/.exec(orderNumber)?.[1]);

    if (!id) {
        throw new ApiError(404, "NOT_FOUND", "This order does not exist.");
    }

    return id;
}


/* ==================== Stock ==================== */

// Locks the products until the transaction ends. Two customers who want
// the last item wait for each other here. The order of the ids is always
// the same, so they can never block each other.
async function lockProducts(transaction, productIds) {
    await transaction.$queryRaw`
        SELECT 1 FROM "Product" WHERE "id" = ANY(${productIds}) ORDER BY "id" FOR UPDATE
    `;

    return transaction.product.findMany({ where: { id: { in: productIds } } });
}

function countByProduct(items) {

    const counts = new Map();

    items.forEach(function ({ productId, quantity }) {
        // The product of an old order can be deleted
        if (productId) {
            counts.set(productId, (counts.get(productId) ?? 0) + quantity);
        }
    });

    return counts;
}

// direction: -1 = take from stock, +1 = give back
export async function changeStock(transaction, items, direction) {

    const counts = countByProduct(items);
    const products = await lockProducts(transaction, [...counts.keys()]);

    for (const product of products) {

        const change = direction * counts.get(product.id);

        if (product.stock + change < 0) {
            throw new ApiError(409, "NOT_ENOUGH_STOCK", product.stock === 0
                ? `${product.name} is out of stock.`
                : `Only ${product.stock} of ${product.name} left in stock.`);
        }

        await transaction.product.update({
            where: { id: product.id },
            data: { stock: { increment: change } }
        });
    }
}


/* ==================== Place an Order ==================== */

// A bigger storage size costs more, in the same ratio as its price.
// js/products.js has the same function for the demo.
function getItemCost(product, storage) {

    if (product.cost === null) {
        return null;
    }

    // The ratio of the prices before the discount
    const originalPrice = Number(product.originalPrice ?? product.price);
    const discount = originalPrice - Number(product.price);
    const ratio = (getOptionPrice(product, storage) + discount) / originalPrice;

    return Math.round(toCents(product.cost) * ratio) / 100;
}

function getOrderItems(cart) {
    return cart.map(function ({ product, color, storage, quantity }) {

        if (product.status !== "Active" || !hasOptions(product, { color, storage })) {
            throw new ApiError(409, "PRODUCT_NOT_AVAILABLE",
                `${product.name} is no longer available. Please remove it from your cart.`);
        }

        return {
            productId: product.id,
            name: product.name,
            image: product.colors.find(item => item.name === color)?.image ?? product.image,
            color,
            storage,
            price: addTax(getOptionPrice(product, storage)),
            cost: getItemCost(product, storage),
            quantity
        };
    });
}

// Everything happens together, or nothing happens
export function placeOrder(userId, { customer, shippingAddress, paymentMethod, coupon, expectedTotal }) {
    return db.$transaction(async function (transaction) {

        // A second click waits here, then it finds an empty cart
        await transaction.$queryRaw`SELECT 1 FROM "User" WHERE "id" = ${userId} FOR UPDATE`;

        const cartProducts = await transaction.cartItem.findMany({ where: { userId } });

        if (cartProducts.length === 0) {
            throw new ApiError(400, "EMPTY_CART", "Your cart is empty.");
        }

        await changeStock(transaction, cartProducts, -1);

        // The products are locked now, so their prices cannot change
        const cart = await transaction.cartItem.findMany({
            where: { userId },
            include: { product: true },
            orderBy: { id: "asc" }
        });

        const items = getOrderItems(cart);
        const { percent } = coupon ? await getActiveCoupon(coupon, userId, transaction) : { percent: 0 };
        const totals = calculateTotals(items, percent);

        if (toCents(totals.total) !== toCents(expectedTotal)) {
            throw new ApiError(409, "CART_CHANGED",
                "Your cart or a price has changed. Please check your cart again.");
        }

        const order = await transaction.order.create({
            data: {
                userId, paymentMethod, coupon, ...customer, ...shippingAddress, ...totals,
                items: { create: items }
            },
            include: orderDetails
        });

        await transaction.cartItem.deleteMany({ where: { userId } });

        return formatOrder(order);
    });
}


/* ==================== Read ==================== */

export async function getAllOrders() {

    const orders = await db.order.findMany({ include: orderDetails, orderBy: { id: "desc" } });

    return orders.map(formatAdminOrder);
}

export async function getUserOrders(userId) {

    const orders = await db.order.findMany({
        where: { userId },
        include: orderDetails,
        orderBy: { id: "desc" }
    });

    return orders.map(formatOrder);
}


/* ==================== Change the Status ==================== */

// beforeChange: runs while the order is locked, and can stop the change
export function changeOrderStatus(orderNumber, status, beforeChange) {

    const id = getOrderId(orderNumber);

    return db.$transaction(async function (transaction) {

        await transaction.$queryRaw`SELECT 1 FROM "Order" WHERE "id" = ${id} FOR UPDATE`;

        const order = await transaction.order.findUnique({ where: { id }, include: orderDetails });

        if (!order) {
            throw new ApiError(404, "NOT_FOUND", "This order does not exist.");
        }

        await beforeChange(order, transaction);

        // Cancelling gives the products back, and undoing it takes them again
        if (order.status !== "Cancelled" && status === "Cancelled") {
            await changeStock(transaction, order.items, +1);
        }

        if (order.status === "Cancelled" && status !== "Cancelled") {
            await changeStock(transaction, order.items, -1);
        }

        const isCancelled = status === "Cancelled";

        const updatedOrder = await transaction.order.update({
            where: { id },
            data: { status, cancelledAt: isCancelled ? order.cancelledAt ?? new Date() : null },
            include: orderDetails
        });

        return formatOrder(updatedOrder);
    });
}

export function cancelMyOrder(userId, orderNumber) {
    return changeOrderStatus(orderNumber, "Cancelled", function (order) {

        // The same answer for the order of another customer
        if (order.userId !== userId) {
            throw new ApiError(404, "NOT_FOUND", "This order does not exist.");
        }

        if (order.status !== "Pending") {
            throw new ApiError(409, "CANNOT_CANCEL", "This order can no longer be cancelled.");
        }
    });
}
