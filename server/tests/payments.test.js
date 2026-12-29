import { createHmac } from "node:crypto";
import request from "supertest";
import { beforeEach, expect, test, vi } from "vitest";
import { app } from "../src/app.js";
import { db } from "../src/db.js";
import { closeOldOrders } from "../src/payments.js";
import { createAdmin, createCustomer, customer } from "./customers.js";
import { paytabs, payWithCard, sentEmails, waitForEmails } from "./outside-services.js";
import { resetDatabase } from "./reset-database.js";

beforeEach(async function () {
    await resetDatabase();
    // The problems of these tests are written in the server log
    vi.spyOn(console, "error").mockImplementation(function () {});
});

const watchId = "apple-watch-ultra";
const PRICE = 752.84;

async function placeOrder(browser, changes) {

    await browser.patch("/api/cart").send({ items: [{ id: watchId, quantity: 1 }] }).expect(200);

    const { body } = await browser.post("/api/orders").send({
        customer,
        shippingAddress: { country: "Jordan", governorate: "Amman", streetAddress: "Street 1" },
        paymentMethod: "Card",
        expectedTotal: PRICE,
        ...changes
    }).expect(201);

    return body.order;
}

const pay = (browser, status = 200) => browser.post("/api/orders/FYN-1/pay").expect(status);
const cancel = browser => browser.post("/api/orders/FYN-1/cancel").expect(200);

async function check(browser) {
    return (await browser.post("/api/orders/FYN-1/check-payment").expect(200)).body.order;
}

const changeStatus = (admin, status, canReopen) => admin.put("/api/admin/orders/FYN-1/status").send({ status, canReopen });

const getOrder = () => db.order.findUniqueOrThrow({ where: { id: 1 } });
const getStock = async () => (await db.product.findUniqueOrThrow({ where: { id: watchId } })).stock;
const countRefunds = () => paytabs.requests.filter(({ tran_type }) => tran_type === "refund").length;

// The time to pay ended a minute ago
function endTimeToPay() {
    return db.order.update({ where: { id: 1 }, data: { payBefore: new Date(Date.now() - 60 * 1000) } });
}

async function createPaidOrder() {
    const browser = await createCustomer();

    await placeOrder(browser);
    await pay(browser);
    payWithCard();
    await check(browser);

    return browser;
}


/* ==================== Paying ==================== */

test("the customer pays on the page of PayTabs, and gets the email after it", async function () {

    const browser = await createCustomer();
    const order = await placeOrder(browser);

    expect(order).toMatchObject({ paymentStatus: "Unpaid", canPay: true });

    const { body } = await pay(browser);

    expect(body.url).toMatch(/^https:\/\/secure-jordan\.paytabs\.com\//);
    expect(paytabs.requests[0]).toMatchObject({
        profile_id: 12345, tran_type: "sale", tran_class: "ecom", cart_currency: "JOD", cart_amount: PRICE,
        paypage_lang: "en", callback: "http://localhost:3000/api/payments/callback",
        return: "http://localhost:3000/api/payments/return/FYN-1"
    });
    // Closes before the order is cancelled
    expect(paytabs.requests[0].paypage_ttl).toBeLessThan(30);

    expect(await check(browser)).toMatchObject({ paymentStatus: "Unpaid", canPay: true });
    expect(sentEmails).toHaveLength(0);

    payWithCard();
    expect(await check(browser)).toMatchObject({ paymentStatus: "Paid", canPay: false, status: "Pending" });
    await check(browser);

    const [email] = await waitForEmails();
    expect(email.subject).toBe("Your order FYN-1 is confirmed");
    expect(email.textContent).toContain("We received your payment");

    // Nothing to pay again
    expect((await pay(browser)).body.url).toBeNull();
});

test("a refused card or a wrong amount does not pay the order", async function () {

    const browser = await createCustomer();

    await placeOrder(browser);
    await pay(browser);

    payWithCard("D");
    payWithCard("H");
    payWithCard("A", { cart_amount: "1.000" });
    payWithCard("A", { cart_currency: "USD" });
    payWithCard("A", { tran_type: "Refund" });

    expect((await check(browser)).paymentStatus).toBe("Unpaid");

    // The second try works
    await pay(browser);
    payWithCard();
    expect((await check(browser)).paymentStatus).toBe("Paid");
});

test("a payment that is not in the list of PayTabs yet is found by its reference", async function () {

    const browser = await createCustomer();

    await placeOrder(browser);
    await pay(browser);
    paytabs.isLate = true;
    payWithCard("A", { tran_ref: `PAGE-${paytabs.requests[0].cart_id}` });

    expect((await check(browser)).paymentStatus).toBe("Paid");
    await waitForEmails();
});

test("paying from two pages returns the second payment once", async function () {

    const browser = await createCustomer();

    await placeOrder(browser);
    await pay(browser);
    const [firstPage] = paytabs.requests;
    await pay(browser);

    payWithCard();
    payWithCard("A", { cart_id: firstPage.cart_id });

    await Promise.all([check(browser), check(browser), check(browser)]);

    expect(countRefunds()).toBe(1);
    expect((await getOrder()).paymentStatus).toBe("Paid");
    await waitForEmails();
});

test("only the owner can pay, and only an open card order", async function () {

    const browser = await createCustomer();
    const stranger = await createCustomer({ email: "second@example.com" });

    await placeOrder(browser);
    await pay(stranger, 404);
    await stranger.post("/api/orders/FYN-1/check-payment").expect(404);
    await request(app).post("/api/orders/FYN-1/pay").expect(401);

    await cancel(browser);
    await pay(browser, 409);

    // Cash on delivery
    await placeOrder(browser, { paymentMethod: "CashOnDelivery" });
    await browser.post("/api/orders/FYN-2/pay").expect(409);
});

test("the order stays open when PayTabs does not answer", async function () {

    const browser = await createCustomer();

    await placeOrder(browser);
    paytabs.isDown = true;
    expect((await pay(browser, 503)).body.error.code).toBe("PAYMENT_NOT_STARTED");

    paytabs.isDown = false;
    await pay(browser);
    payWithCard();

    // The answer is only late
    paytabs.isDown = true;
    expect((await check(browser)).paymentStatus).toBe("Unpaid");
    await endTimeToPay();
    expect(await closeOldOrders()).toBe(true);
    expect((await getOrder()).status).toBe("Pending");

    paytabs.isDown = false;
    await closeOldOrders();
    expect(await getOrder()).toMatchObject({ status: "Pending", paymentStatus: "Paid" });
});


/* ==================== News From PayTabs ==================== */

test("only a message with the signature of PayTabs is accepted", async function () {

    const browser = await createCustomer();

    await placeOrder(browser);
    await pay(browser);

    const body = JSON.stringify({ cart_id: payWithCard(), payment_result: { response_status: "A" } });
    const sign = key => createHmac("sha256", key).update(body).digest("hex");
    const send = signature => request(app).post("/api/payments/callback")
        .set({ "Content-Type": "application/json", Signature: signature, "Sec-Fetch-Site": "cross-site" }).send(body);

    await send("").expect(403);
    await send(sign("another-key")).expect(403);
    await request(app).post("/api/payments/callback").expect(403);
    expect((await getOrder()).paymentStatus).toBe("Unpaid");

    await send(sign("test-server-key")).expect(200);
    expect((await getOrder()).paymentStatus).toBe("Paid");
});

test("a signed message that is not true changes nothing", async function () {

    const browser = await createCustomer();

    await placeOrder(browser);
    await pay(browser);

    const body = JSON.stringify({ cart_id: paytabs.requests[0].cart_id, payment_result: { response_status: "A" } });

    await request(app).post("/api/payments/callback")
        .set("Signature", createHmac("sha256", "test-server-key").update(body).digest("hex")).send(body).expect(200);

    expect((await getOrder()).paymentStatus).toBe("Unpaid");
});

test("the customer comes back to the order page", async function () {

    // The page of PayTabs sends a form from its own address
    const answer = await request(app).post("/api/payments/return/FYN-1")
        .set("Sec-Fetch-Site", "cross-site").type("form").send({ respStatus: "A" }).expect(303);

    expect(answer.headers.location).toBe("/pages/order-complete.html?order=FYN-1");

    const { headers } = await request(app).get("/api/payments/return/x%2F%2Fevil.com%0d%0aA").expect(303);
    expect(headers.location).toMatch(/^\/pages\/order-complete\.html\?order=x%2F%2Fevil/);
});


/* ==================== Not Paid in Time ==================== */

test("an unpaid order is cancelled, and everything comes back", async function () {

    const browser = await createCustomer();
    const { id: userId } = await db.user.findUniqueOrThrow({ where: { email: customer.email } });
    const stock = await getStock();

    await db.pointsChange.create({ data: { userId, type: "Admin", amount: 100 } });
    await placeOrder(browser, { points: 100, expectedTotal: 751.84 });
    await pay(browser);

    // Still in time
    expect(await closeOldOrders()).toBe(true);
    expect(await getStock()).toBe(stock - 1);

    await endTimeToPay();
    await pay(browser, 409);
    await closeOldOrders();

    expect(await getOrder()).toMatchObject({ status: "Cancelled", paymentStatus: "Unpaid" });
    expect(await getStock()).toBe(stock);
    expect((await db.pointsChange.aggregate({ _sum: { amount: true } }))._sum.amount).toBe(100);

    const [email] = await waitForEmails();
    expect(email.textContent).not.toContain("goes back to your card");
});

test("an order paid at the last moment is not cancelled", async function () {

    const browser = await createCustomer();

    await placeOrder(browser);
    await pay(browser);
    payWithCard();
    await endTimeToPay();
    await closeOldOrders();

    expect(await getOrder()).toMatchObject({ status: "Pending", paymentStatus: "Paid" });
});

test("a payment that comes after the order was cancelled goes back", async function () {

    const browser = await createCustomer();

    await placeOrder(browser);
    await pay(browser);
    await cancel(browser);
    payWithCard();

    await db.payment.updateMany({ data: { createdAt: new Date(Date.now() - 60 * 60 * 1000) } });

    expect(await closeOldOrders()).toBe(false);
    expect(await getOrder()).toMatchObject({ status: "Cancelled", paymentStatus: "Refunded" });
    expect(countRefunds()).toBe(1);
});


/* ==================== Cancel and Refund ==================== */

test("cancelling a paid order returns the full amount once", async function () {

    const browser = await createPaidOrder();
    const { body } = await cancel(browser);

    expect(body.order).toMatchObject({ status: "Cancelled", paymentStatus: "Refunded" });
    expect(paytabs.requests.at(-1)).toMatchObject({ tran_type: "refund", tran_ref: "TST1", cart_amount: PRICE });

    await closeOldOrders();
    expect(countRefunds()).toBe(1);

    await waitForEmails(2);
    expect(sentEmails.some(email => email.textContent.includes("The full amount goes back to your card."))).toBe(true);
});

test("a refund that failed is tried again, and never sent twice", async function () {

    const browser = await createPaidOrder();
    const tryLater = () => db.payment.updateMany({ data: { refundTriedAt: new Date(Date.now() - 60 * 60 * 1000) } });

    paytabs.refundStatus = "D";
    expect((await cancel(browser)).body.order).toMatchObject({ status: "Cancelled", paymentStatus: "Paid" });
    expect(await closeOldOrders()).toBe(true);
    // Not again before some minutes
    expect(countRefunds()).toBe(1);

    // This one worked, but its answer was lost
    paytabs.transactions.at(-1).payment_result.response_status = "A";
    await tryLater();
    expect(await closeOldOrders()).toBe(false);
    expect((await getOrder()).paymentStatus).toBe("Refunded");
    expect(countRefunds()).toBe(1);
});

test("the admin cannot ship an unpaid card order, and cancelling a paid one returns the money", async function () {

    const browser = await createCustomer();
    const admin = await createAdmin();

    await placeOrder(browser);

    for (const status of ["Processing", "Shipped", "Delivered"]) {
        expect((await changeStatus(admin, status).expect(409)).body.error.code).toBe("ORDER_NOT_PAID");
    }

    await pay(browser);
    payWithCard();
    await check(browser);
    await changeStatus(admin, "Shipped").expect(200);

    const { body } = await changeStatus(admin, "Cancelled").expect(200);

    expect(body.order.paymentStatus).toBe("Refunded");
    expect((await changeStatus(admin, "Pending").expect(409)).body.error.code).toBe("CARD_ORDER_CANCELLED");
});

test("cash on delivery is paid when the order is delivered", async function () {

    const browser = await createCustomer();
    const admin = await createAdmin();
    const order = await placeOrder(browser, { paymentMethod: "CashOnDelivery" });

    expect(order).toMatchObject({ paymentStatus: "Unpaid", canPay: false, payBefore: null });

    const getPaymentStatus = async (status, canReopen) => (await changeStatus(admin, status, canReopen).expect(200)).body.order.paymentStatus;

    expect(await getPaymentStatus("Shipped")).toBe("Unpaid");
    expect(await getPaymentStatus("Delivered")).toBe("Paid");
    expect(await getPaymentStatus("Shipped")).toBe("Unpaid");
    expect(await getPaymentStatus("Cancelled")).toBe("Unpaid");
    expect(await getPaymentStatus("Pending", true)).toBe("Unpaid");
    expect(paytabs.requests).toHaveLength(0);
});
