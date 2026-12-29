/* ==================================================
   PAYMENTS
   Opens the payment of an order, and asks PayTabs what
   happened to it. The browser of the customer is never
   trusted: an order is Paid only when PayTabs says so.
================================================== */

import { randomBytes } from "node:crypto";
import { db } from "./db.js";
import { ApiError } from "./errors.js";
import { emailCustomer } from "./order-emails.js";
import { canPay, changeOrderStatus, formatOrder, orderDetails } from "./orders.js";
import { findSale, isRefunded, openPaymentPage, refund } from "./paytabs.js";
import { clearPublicData } from "./public-data.js";

const MINUTE = 60 * 1000;

// A payment page closes before this, so its answer is final
const FINAL_AFTER = 45 * MINUTE;

// Before asking again for a refund that failed
const REFUND_AGAIN_AFTER = 10 * MINUTE;

const getTimeBefore = time => new Date(Date.now() - time);

function getOrder(id) {
    return db.order.findUniqueOrThrow({ where: { id }, include: orderDetails });
}


/* ==================== Save a Payment ==================== */

async function savePaid(payment, reference) {

    const paidOrder = await db.$transaction(async function (transaction) {

        // The page of the customer and PayTabs can ask at the same moment
        await transaction.$queryRaw`SELECT 1 FROM "Order" WHERE "id" = ${payment.orderId} FOR UPDATE`;

        const { count } = await transaction.payment.updateMany({
            where: { id: payment.id, state: "Started" },
            data: { state: "Paid", reference }
        });

        const order = await transaction.order.findUniqueOrThrow({ where: { id: payment.orderId } });

        // Too late, or paid twice from two pages: refundPayments() returns it
        if (count === 0 || order.status === "Cancelled" || order.paymentStatus !== "Unpaid") {
            return null;
        }

        return transaction.order.update({
            where: { id: order.id }, data: { paymentStatus: "Paid" }, include: orderDetails
        });
    });

    if (paidOrder) {
        emailCustomer(formatOrder(paidOrder), true);
    }
}


/* ==================== Return the Money ==================== */

// All payments of a cancelled order, and the second payment of any other order
async function getPaymentsToRefund(orderId) {

    const { status, payments } = await db.order.findUniqueOrThrow({
        where: { id: orderId },
        include: { payments: { where: { state: "Paid" }, orderBy: { id: "asc" } } }
    });

    return status === "Cancelled" ? payments : payments.slice(1);
}

async function refundPayment(payment) {

    // Two requests at the same moment: only one of them continues
    const { count } = await db.payment.updateMany({
        where: {
            id: payment.id,
            state: "Paid",
            OR: [{ refundTriedAt: null }, { refundTriedAt: { lt: getTimeBefore(REFUND_AGAIN_AFTER) } }]
        },
        data: { refundTriedAt: new Date() }
    });

    if (count === 0) {
        return;
    }

    // The last try may have worked, although its answer was lost
    if (!payment.refundTriedAt || !await isRefunded(payment)) {
        await refund(payment);
    }

    await db.$transaction([
        db.payment.update({ where: { id: payment.id }, data: { state: "Refunded" } }),
        db.order.updateMany({
            where: { id: payment.orderId, status: "Cancelled" }, data: { paymentStatus: "Refunded" }
        })
    ]);
}

async function refundPayments(orderId) {
    for (const payment of await getPaymentsToRefund(orderId)) {
        await refundPayment(payment);
    }
}


/* ==================== Ask PayTabs ==================== */

// Safe to run many times: it only saves what is new
async function settleOrder(orderId) {

    const payments = await db.payment.findMany({ where: { orderId, state: "Started" } });

    for (const payment of payments) {
        const reference = await findSale(payment);

        if (reference) {
            await savePaid(payment, reference);
        } else if (payment.createdAt < getTimeBefore(FINAL_AFTER)) {
            await db.payment.updateMany({
                where: { id: payment.id, state: "Started" }, data: { state: "Failed" }
            });
        }
    }

    await refundPayments(orderId);
}

// PayTabs sends the name of the payment, with its signature
export async function checkPayment(cartId) {

    const payment = await db.payment.findUnique({ where: { cartId } });

    // The same PayTabs account can also be used by a store on your computer
    if (payment) {
        await settleOrder(payment.orderId);
    }
}


/* ==================== For the Customer ==================== */

async function findMyOrder(userId, id) {

    const order = await db.order.findFirst({ where: { id, userId }, include: orderDetails });

    if (!order) {
        throw new ApiError(404, "NOT_FOUND", "errors.orderNotFound");
    }

    return order;
}

function paymentNotStarted(error) {
    console.error(`Payment not started: ${error.message}`);

    return new ApiError(503, "PAYMENT_NOT_STARTED", "errors.paymentNotStarted");
}

// Returns the address of the payment page, or null if the order is already paid
export async function startPayment(userId, orderId, language) {

    await findMyOrder(userId, orderId);

    try {
        // An older page may be paid already
        await settleOrder(orderId);
    } catch (error) {
        throw paymentNotStarted(error);
    }

    const order = await getOrder(orderId);

    if (order.payBefore && order.paymentStatus === "Paid") {
        return null;
    }

    const minutes = Math.floor((order.payBefore - Date.now()) / MINUTE);

    if (!canPay(order) || minutes < 1) {
        throw new ApiError(409, "CANNOT_PAY", "errors.cannotPay");
    }

    // The end is random, because the order numbers of the live store
    // and of a store on your computer can be the same
    const cartId = `FYN-${orderId}-${randomBytes(6).toString("hex")}`;
    const { id } = await db.payment.create({ data: { orderId, cartId, amount: order.total } });

    watchPayments();

    try {
        const { reference, url } = await openPaymentPage({ cartId, order, language, minutes });

        // Only if the answer of PayTabs did not come first
        await db.payment.updateMany({ where: { id, state: "Started" }, data: { reference } });

        return url;
    } catch (error) {
        await db.payment.updateMany({ where: { id, state: "Started" }, data: { state: "Failed" } });
        throw paymentNotStarted(error);
    }
}

export async function checkMyPayment(userId, orderId) {

    await findMyOrder(userId, orderId);

    try {
        await settleOrder(orderId);
    } catch (error) {
        // The page shows what is saved, and closeOldOrders() asks again
        console.error(`Payment not checked: ${error.message}`);
    }

    return formatOrder(await getOrder(orderId));
}

// The order is already cancelled, so a problem here does not stop the
// answer: closeOldOrders() tries again
export async function refundCancelledOrder(order) {

    if (order.status !== "Cancelled" || !order.payBefore) {
        return order;
    }

    const id = Number(order.orderNumber.slice(4));

    try {
        await settleOrder(id);
    } catch (error) {
        console.error(`${order.orderNumber} not refunded yet: ${error.message}`);
        watchPayments();
    }

    const { paymentStatus } = await db.order.findUniqueOrThrow({ where: { id } });

    return { ...order, paymentStatus };
}


/* ==================== Every Minute ==================== */

async function closeOrder(id) {

    // Never cancel an order before PayTabs says that it is not paid
    await settleOrder(id);

    const { paymentStatus, status, payBefore } = await db.order.findUniqueOrThrow({ where: { id } });

    if (paymentStatus === "Unpaid" && status === "Pending" && payBefore < new Date()) {

        await changeOrderStatus(`FYN-${id}`, "Cancelled", function (order) {
            if (order.paymentStatus !== "Unpaid" || order.status !== "Pending") {
                throw new Error("The order changed at the same moment");
            }
        });

        // The products are back in the store
        clearPublicData();
    }
}

// Cancels the orders that were not paid in time, checks the pages that
// closed without an answer, and tries the refunds that failed.
// Returns true while something is still open.
export async function closeOldOrders() {

    const isWaiting = { payBefore: { not: null }, paymentStatus: "Unpaid", status: "Pending" };

    const orders = await db.order.findMany({
        where: {
            OR: [
                { ...isWaiting, payBefore: { lt: new Date() } },
                { payments: { some: { state: "Started", createdAt: { lt: getTimeBefore(FINAL_AFTER) } } } },
                { status: "Cancelled", payments: { some: { state: "Paid" } } },
                // A second payment of the same order
                { payments: { some: { state: "Paid", refundTriedAt: { not: null } } } }
            ]
        },
        select: { id: true }
    });

    for (const { id } of orders) {
        try {
            await closeOrder(id);
        } catch (error) {
            console.error(`FYN-${id} not closed: ${error.message}`);
        }
    }

    const openOrders = await db.order.count({
        where: {
            OR: [
                isWaiting,
                { payments: { some: { state: "Started" } } },
                { status: "Cancelled", payments: { some: { state: "Paid" } } },
                { payments: { some: { state: "Paid", refundTriedAt: { not: null } } } }
            ]
        }
    });

    return openOrders > 0;
}

let timer = null;

// Stops when nothing is open, so the free database can sleep
export function watchPayments() {

    if (timer) {
        return;
    }

    timer = setTimeout(async function () {

        const isOpen = await closeOldOrders().catch(function (error) {
            console.error(error);
            return true;
        });

        timer = null;

        if (isOpen) {
            watchPayments();
        }
    }, MINUTE);

    // Does not keep the server running when it should stop
    timer.unref();
}
