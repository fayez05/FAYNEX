/* ==================================================
   PAYTABS
   The card payments (https://docs.paytabs.com). The
   customer writes the card on the page of PayTabs, so
   its number never reaches this server.
================================================== */

import { createHmac, timingSafeEqual } from "node:crypto";
import { config } from "./config.js";
import { toCents } from "./prices.js";

const CURRENCY = "JOD";

// Do not wait forever for an answer
const TIMEOUT = 20 * 1000;


/* ==================== Send ==================== */

async function askPaytabs(action, data) {

    const response = await fetch(`${config.PAYTABS_URL}/payment/${action}`, {
        method: "POST",
        headers: { authorization: config.PAYTABS_SERVER_KEY, "Content-Type": "application/json" },
        body: JSON.stringify({ profile_id: Number(config.PAYTABS_PROFILE_ID), ...data }),
        signal: AbortSignal.timeout(TIMEOUT)
    });

    const answer = await response.json().catch(() => null);

    if (!response.ok || !answer) {
        const error = new Error(`PayTabs answered ${response.status} ${answer?.code ?? ""} ${answer?.message ?? ""}`);
        error.status = response.status;
        throw error;
    }

    return answer;
}


/* ==================== Open a Payment Page ==================== */

// The customer is sent to this address, so it must be a page of PayTabs
function isPaymentPage(url) {
    const { origin, protocol, hostname } = new URL(url);

    return origin === new URL(config.PAYTABS_URL).origin
        || protocol === "https:" && hostname.endsWith(".paytabs.com");
}

// minutes: the page closes after them
export async function openPaymentPage({ cartId, order, language, minutes }) {

    const answer = await askPaytabs("request", {
        tran_type: "sale",
        tran_class: "ecom",
        cart_id: cartId,
        cart_description: `Order FYN-${order.id}`,
        cart_currency: CURRENCY,
        cart_amount: Number(order.total),
        paypage_lang: language,
        paypage_ttl: minutes,
        hide_shipping: true,
        customer_details: {
            name: `${order.firstName} ${order.lastName}`,
            email: order.email,
            phone: order.phone,
            street1: order.streetAddress,
            city: order.governorate,
            country: "JO"
        },
        callback: `${config.WEBSITE_URL}/api/payments/callback`,
        return: `${config.WEBSITE_URL}/api/payments/return/FYN-${order.id}`
    });

    if (!answer.redirect_url || !isPaymentPage(answer.redirect_url)) {
        throw new Error("PayTabs sent no payment page");
    }

    return { reference: answer.tran_ref, url: answer.redirect_url };
}


/* ==================== Read ==================== */

// search: { tran_ref } or { cart_id }
async function findTransactions(search) {

    try {
        const answer = await askPaytabs("query", search);

        return Array.isArray(answer) ? answer : [answer];
    } catch (error) {

        // The customer opened the page, and did not try a card
        if (error.status === 404) {
            return [];
        }

        throw error;
    }
}

function isApproved(transaction, type, amount) {
    return String(transaction.tran_type).toLowerCase() === type
        // "A" is the only answer that means the money moved
        && transaction.payment_result?.response_status === "A"
        && transaction.cart_currency === CURRENCY
        && toCents(Number(transaction.cart_amount)) === toCents(Number(amount));
}

// Returns the reference of PayTabs, or null when it is not paid
export async function findSale({ cartId, reference, amount }) {

    // A new transaction can be missing from the list of the cart for some
    // minutes, so its own reference is first
    for (const search of [reference && { tran_ref: reference }, { cart_id: cartId }]) {
        const transactions = search ? await findTransactions(search) : [];
        const sale = transactions.find(transaction => isApproved(transaction, "sale", amount));

        if (sale) {
            return sale.tran_ref;
        }
    }

    return null;
}

export async function isRefunded({ cartId, amount }) {

    const transactions = await findTransactions({ cart_id: cartId });

    return transactions.some(transaction => isApproved(transaction, "refund", amount));
}


/* ==================== Return the Money ==================== */

export async function refund({ cartId, reference, amount, orderId }) {

    const answer = await askPaytabs("request", {
        tran_type: "refund",
        tran_class: "ecom",
        tran_ref: reference,
        cart_id: cartId,
        cart_description: `Order FYN-${orderId} was cancelled`,
        cart_currency: CURRENCY,
        cart_amount: Number(amount)
    });

    const { response_status: status, response_message: message } = answer.payment_result ?? {};

    if (status !== "A") {
        throw new Error(`PayTabs refused the refund: ${status} ${message}`);
    }
}


/* ==================== Check the Signature ==================== */

// Only PayTabs and this server know the key, so nobody else can sign
export function isSignedByPaytabs(body, signature) {

    const expected = createHmac("sha256", config.PAYTABS_SERVER_KEY).update(body).digest();
    const received = Buffer.from(String(signature), "hex");

    return received.length === expected.length && timingSafeEqual(received, expected);
}
