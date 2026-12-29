/* ==================================================
   ORDERS
================================================== */

import { z } from "zod";
import { checkPieces } from "./cart.js";
import { config } from "./config.js";
import { getActiveCoupon } from "./coupons.js";
import { db } from "./db.js";
import { ApiError } from "./errors.js";
import { emailCustomer } from "./order-emails.js";
import {
    changeOrderPoints, getEarnedPoints, getMostPoints, getPointsBalance, getPointsSettings, getPointsValue,
    POINTS_STEP, useOrderPoints
} from "./points.js";
import { addTax, calculateTotals, toCents } from "./prices.js";
import { emailRule, profileSchema } from "./users.js";
import {
    findVariant, getChoiceTranslations, getItemImage, getItemName, getVariantName, withVariants
} from "./variants.js";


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
        governorate: z.enum(GOVERNORATES, "errors.governorateRequired"),
        streetAddress: z.string().trim().min(1, "errors.streetRequired").max(200),
        apartment: optionalText,
        zipCode: optionalText
    }),
    paymentMethod: z.enum(["Card", "CashOnDelivery"], "errors.paymentRequired"),
    coupon: z.string().trim().toUpperCase().default(""),
    points: z.int("errors.wrongPoints").min(0, "errors.wrongPoints")
        .multipleOf(POINTS_STEP, "errors.wrongPoints").default(0),
    // What the customer saw, to stop if a price changed since then
    expectedTotal: z.number()
});


/* ==================== Card Payments ==================== */

// The products are kept for the customer during this time
const MINUTES_TO_PAY = 30;

export const hasCardPayments = Boolean(config.PAYTABS_SERVER_KEY);

export function canPay({ payBefore, paymentStatus, status }) {
    return payBefore > new Date() && paymentStatus === "Unpaid" && status === "Pending";
}

// Cash is paid at the door. For a card, only PayTabs decides (payments.js).
function getPaymentStatus({ payBefore, paymentStatus, status: oldStatus }, status, canReopen) {

    const isReopening = oldStatus === "Cancelled" && status !== "Cancelled";

    // The page of the admin can be older than the cancelling
    if (!payBefore && isReopening && !canReopen) {
        throw new ApiError(409, "ORDER_CANCELLED", "errors.orderCancelled");
    }

    if (!payBefore) {
        return status === "Delivered" ? "Paid" : "Unpaid";
    }

    if (paymentStatus !== "Paid" && !["Pending", "Cancelled"].includes(status)) {
        throw new ApiError(409, "ORDER_NOT_PAID", "errors.orderNotPaid");
    }

    // The money went back to the customer
    if (isReopening) {
        throw new ApiError(409, "CARD_ORDER_CANCELLED", "errors.cardOrderCancelled");
    }

    return paymentStatus;
}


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
        paymentStatus: order.paymentStatus,
        canPay: canPay(order),
        payBefore: order.payBefore,
        products: order.items.map(function (item) {
            return {
                id: item.productId,
                name: item.name,
                translations: item.translations,
                image: item.image,
                color: item.color || undefined,
                option: item.option || undefined,
                price: Number(item.price),
                quantity: item.quantity
            };
        }),
        subtotal: Number(order.subtotal),
        discount: Number(order.discount),
        shipping: Number(order.shipping),
        tax: Number(order.tax),
        total: Number(order.total),
        pointsUsed: order.pointsUsed,
        pointsDiscount: Number(order.pointsDiscount),
        pointsEarned: order.pointsEarned,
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
export function getOrderId(orderNumber) {

    const id = Number(/^FYN-(\d{1,9})$/.exec(orderNumber)?.[1]);

    if (!id) {
        throw new ApiError(404, "NOT_FOUND", "errors.orderNotFound");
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

    return transaction.product.findMany({ where: { id: { in: productIds } }, include: withVariants });
}

// direction: -1 = take from stock, +1 = give back
export async function changeStock(transaction, items, direction) {

    // The product of an old order can be deleted
    const productIds = [...new Set(items.map(item => item.productId).filter(Boolean))];
    const products = await lockProducts(transaction, productIds);

    for (const item of items) {

        const product = products.find(({ id }) => id === item.productId);
        const variant = product && findVariant(product, item);

        // The admin deleted it. New orders are stopped in getOrderItems().
        if (!variant) {
            continue;
        }

        const change = direction * item.quantity;

        if (variant.stock + change < 0) {
            

            throw new ApiError(409, "NOT_ENOUGH_STOCK", variant.stock === 0
                ? "errors.outOfStock"
                : "errors.onlyLeft", language => ({ name: getVariantName(product, item, language), stock: variant.stock }));
        }

        const data = { stock: { increment: change } };

        // The product keeps the stock of all its variants together
        await transaction.product.update({ where: { id: product.id }, data });

        if (variant !== product) {
            await transaction.productVariant.update({ where: { id: variant.id }, data });
        }
    }
}


/* ==================== Place an Order ==================== */

function getOrderItems(cart) {
    return cart.map(function ({ product, color, option, quantity }) {

        const variant = findVariant(product, { color, option });

        if (product.status !== "Active" || !variant) {
            throw new ApiError(409, "PRODUCT_NOT_AVAILABLE",
                "errors.notAvailable", language => ({ name: getItemName(product, language) }));
        }

        return {
            productId: product.id,
            name: product.name,
            translations: getChoiceTranslations(product, { color, option }),
            image: getItemImage(product, color),
            color,
            option,
            price: addTax(Number(variant.price)),
            cost: variant.cost,
            quantity
        };
    });
}

// The user is locked, so two orders can never use the same points
async function getPointsTotals(transaction, userId, items, percent, points) {

    const settings = await getPointsSettings(transaction);
    const { total: price } = calculateTotals(items, percent);

    if (points > 0 && points > getMostPoints(await getPointsBalance(userId, transaction), price, settings)) {
        throw new ApiError(400, "WRONG_POINTS", "errors.notEnoughPoints");
    }

    const pointsDiscount = getPointsValue(points, settings);
    const totals = calculateTotals(items, percent, pointsDiscount);

    return { ...totals, pointsUsed: points, pointsDiscount, pointsEarned: getEarnedPoints(totals.total, settings) };
}

// Everything happens together, or nothing happens
export async function placeOrder(userId, form) {

    const { customer, shippingAddress, paymentMethod, coupon, points, expectedTotal } = form;

    const isCard = paymentMethod === "Card";

    if (isCard && !hasCardPayments) {
        throw new ApiError(400, "CARD_NOT_AVAILABLE", "errors.cardNotAvailable");
    }

    const order = await db.$transaction(async function (transaction) {

        // A second click waits here, then it finds an empty cart
        await transaction.$queryRaw`SELECT 1 FROM "User" WHERE "id" = ${userId} FOR UPDATE`;

        const cartProducts = await transaction.cartItem.findMany({ where: { userId } });

        if (cartProducts.length === 0) {
            throw new ApiError(400, "EMPTY_CART", "errors.emptyCart");
        }

        await changeStock(transaction, cartProducts, -1);

        // The products are locked now, so their prices cannot change
        const cart = await transaction.cartItem.findMany({
            where: { userId },
            include: { product: { include: withVariants } },
            orderBy: { id: "asc" }
        });

        checkPieces(cart);

        const items = getOrderItems(cart);
        const { percent } = coupon ? await getActiveCoupon(coupon, userId, transaction) : { percent: 0 };
        const totals = await getPointsTotals(transaction, userId, items, percent, points);

        if (toCents(totals.total) !== toCents(expectedTotal)) {
            throw new ApiError(409, "CART_CHANGED",
                "errors.cartChanged");
        }

        const newOrder = await transaction.order.create({
            data: {
                userId, paymentMethod, coupon, ...customer, ...shippingAddress, ...totals,
                payBefore: isCard ? new Date(Date.now() + MINUTES_TO_PAY * 60 * 1000) : null,
                items: { create: items }
            },
            include: orderDetails
        });

        await useOrderPoints(transaction, newOrder);
        await transaction.cartItem.deleteMany({ where: { userId } });

        return formatOrder(newOrder);
    });

    // With a card, the email is sent after the payment
    if (!isCard) {
        emailCustomer(order, true);
    }

    return order;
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
// canReopen: the admin agreed to open a cancelled order again
export async function changeOrderStatus(orderNumber, status, beforeChange, canReopen = false) {

    const id = getOrderId(orderNumber);

    const { order, isNewStatus } = await db.$transaction(async function (transaction) {

        await transaction.$queryRaw`SELECT 1 FROM "Order" WHERE "id" = ${id} FOR UPDATE`;

        const oldOrder = await transaction.order.findUnique({ where: { id }, include: orderDetails });

        if (!oldOrder) {
            throw new ApiError(404, "NOT_FOUND", "errors.orderNotFound");
        }

        await beforeChange(oldOrder, transaction);

        const paymentStatus = getPaymentStatus(oldOrder, status, canReopen);

        // Before the products: a new order also locks the user first, and then
        // the products, so they can never block each other
        await changeOrderPoints(transaction, oldOrder, status);

        // Cancelling gives the products back, and undoing it takes them again
        if (oldOrder.status !== "Cancelled" && status === "Cancelled") {
            await changeStock(transaction, oldOrder.items, +1);
        }

        if (oldOrder.status === "Cancelled" && status !== "Cancelled") {
            await changeStock(transaction, oldOrder.items, -1);
        }

        const isCancelled = status === "Cancelled";

        const updatedOrder = await transaction.order.update({
            where: { id },
            data: { status, paymentStatus, cancelledAt: isCancelled ? oldOrder.cancelledAt ?? new Date() : null },
            include: orderDetails
        });

        return { order: formatOrder(updatedOrder), isNewStatus: oldOrder.status !== status };
    });

    // Saving the same status again sends nothing
    if (isNewStatus) {
        emailCustomer(order);
    }

    return order;
}

export function cancelMyOrder(userId, orderNumber) {
    return changeOrderStatus(orderNumber, "Cancelled", function (order) {

        // The same answer for the order of another customer
        if (order.userId !== userId) {
            throw new ApiError(404, "NOT_FOUND", "errors.orderNotFound");
        }

        if (order.status !== "Pending") {
            throw new ApiError(409, "CANNOT_CANCEL", "errors.cannotCancel");
        }
    });
}
