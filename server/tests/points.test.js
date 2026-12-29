import { beforeEach, expect, test } from "vitest";
import { db } from "../src/db.js";
import { getEarnedPoints, getMostPoints, getPointsValue } from "../src/points.js";
import { createAdmin, createCustomer, customer } from "./customers.js";
import { resetDatabase } from "./reset-database.js";

beforeEach(resetDatabase);

// One watch is 752.84 JOD with tax, so half of it is 376.42 JOD
const watchId = "apple-watch-ultra";

const orderData = {
    customer,
    shippingAddress: { country: "Jordan", governorate: "Amman", streetAddress: "Street 1" },
    paymentMethod: "CashOnDelivery"
};

const settings = { isActive: true, pointsPerDinar: 1, pointsForDinar: 100 };

async function getCustomerId() {
    return (await db.user.findUniqueOrThrow({ where: { email: customer.email } })).id;
}

async function givePoints(amount) {
    await db.pointsChange.create({ data: { userId: await getCustomerId(), type: "Admin", amount } });
}

async function getBalance() {
    return (await db.pointsChange.aggregate({ _sum: { amount: true } }))._sum.amount ?? 0;
}

async function sendOrder(browser, data) {
    await browser.patch("/api/cart").send({ items: [{ id: watchId, quantity: 1 }] }).expect(200);

    return browser.post("/api/orders").send({ ...orderData, ...data });
}

async function createOrder(browser, points, expectedTotal) {
    const { status, body } = await sendOrder(browser, { points, expectedTotal });

    expect(status, JSON.stringify(body)).toBe(201);

    return body.order;
}

function changeStatus(admin, order, status, canReopen) {
    return admin.put(`/api/admin/orders/${order.orderNumber}/status`).send({ status, canReopen }).expect(200);
}


/* ==================== Rules ==================== */

test("counts the points, their value, and how many an order takes", function () {

    expect(getEarnedPoints(45.9, settings)).toBe(45);
    expect(getEarnedPoints(45.9, { ...settings, pointsPerDinar: 3 })).toBe(135);
    expect(getPointsValue(300, settings)).toBe(3);
    // Never more than the points are worth
    expect(getPointsValue(100, { ...settings, pointsForDinar: 300 })).toBe(0.33);

    // All the hundreds of the balance
    expect(getMostPoints(350, 1000, settings)).toBe(300);
    // Half of 10 JOD
    expect(getMostPoints(5000, 10, settings)).toBe(500);
    expect(getMostPoints(5000, 1.9, settings)).toBe(0);
    expect(getMostPoints(99, 1000, settings)).toBe(0);
    expect(getMostPoints(-50, 1000, settings)).toBe(0);

    const off = { ...settings, isActive: false };

    expect(getMostPoints(5000, 1000, off)).toBe(0);
    expect(getEarnedPoints(1000, off)).toBe(0);
});


/* ==================== Collecting ==================== */

test("the points come when the order is delivered, and leave if that changes", async function () {

    const browser = await createCustomer();
    const admin = await createAdmin();
    const order = await createOrder(browser, 0, 752.84);

    expect(order).toMatchObject({ pointsEarned: 752, pointsUsed: 0, pointsDiscount: 0 });
    expect(await getBalance()).toBe(0);

    await changeStatus(admin, order, "Shipped");
    expect(await getBalance()).toBe(0);

    await changeStatus(admin, order, "Delivered");
    // Saving it twice gives nothing more
    await changeStatus(admin, order, "Delivered");
    expect(await getBalance()).toBe(752);

    await changeStatus(admin, order, "Shipped");
    expect(await getBalance()).toBe(0);
});

test("the balance goes below zero when the points were already used", async function () {

    const browser = await createCustomer();
    const admin = await createAdmin();
    const first = await createOrder(browser, 0, 752.84);

    await changeStatus(admin, first, "Delivered");
    await createOrder(browser, 700, 745.84);
    expect(await getBalance()).toBe(52);

    await changeStatus(admin, first, "Cancelled");
    expect(await getBalance()).toBe(-700);

    // Nothing to use now
    expect((await sendOrder(browser, { points: 100, expectedTotal: 751.84 })).status).toBe(400);
});


/* ==================== Using ==================== */

test("points are taken off after the coupon, and the tax fits the new total", async function () {

    const browser = await createCustomer();

    await givePoints(1000);

    // 752.84 - 75.28 = 677.56, and then 10 JOD of points
    const { status, body: { order } } = await sendOrder(browser, {
        coupon: "FAYNEX10", points: 1000, expectedTotal: 667.56
    });

    expect(status).toBe(201);
    expect(order).toMatchObject({
        discount: 75.28, pointsUsed: 1000, pointsDiscount: 10, total: 667.56, tax: 92.08, pointsEarned: 667
    });
    expect(await getBalance()).toBe(0);
});

test("refuses points that the customer does not have or cannot use", async function () {

    const browser = await createCustomer();

    const refuse = async function (points, expectedTotal, code) {
        const { status, body } = await sendOrder(browser, { points, expectedTotal });

        expect([status, body.error.code]).toEqual([400, code]);
    };

    await refuse(100, 751.84, "WRONG_POINTS");

    await givePoints(50000);
    await refuse(150, 751.34, "INVALID_DATA");
    await refuse(-100, 753.84, "INVALID_DATA");
    // More than half of the order
    await refuse(37700, 375.84, "WRONG_POINTS");

    expect(await db.order.count()).toBe(0);
    expect(await getBalance()).toBe(50000);

    // Exactly the most
    expect((await createOrder(browser, 37600, 376.84)).total).toBe(376.84);
});

test("two orders at the same moment cannot use the same points", async function () {

    const browser = await createCustomer();

    await givePoints(500);
    await browser.patch("/api/cart").send({ items: [{ id: watchId, quantity: 1 }] }).expect(200);

    const order = { ...orderData, points: 500, expectedTotal: 747.84 };
    const answers = await Promise.all([1, 2, 3].map(() => browser.post("/api/orders").send(order)));

    expect(answers.filter(({ status }) => status === 201)).toHaveLength(1);
    expect(await getBalance()).toBe(0);
});

test("cancelling returns the used points once, and undoing it takes them again", async function () {

    const browser = await createCustomer();
    const admin = await createAdmin();

    await givePoints(500);

    const order = await createOrder(browser, 500, 747.84);
    const { body } = await browser.post(`/api/orders/${order.orderNumber}/cancel`).expect(200);

    // The page shows them at once
    expect(body.points.balance).toBe(500);
    expect(body.points.changes.map(({ type, amount, orderNumber }) => [type, amount, orderNumber])).toEqual([
        ["Returned", 500, "FYN-1"], ["Used", -500, "FYN-1"], ["Admin", 500, null]
    ]);

    await browser.post(`/api/orders/${order.orderNumber}/cancel`).expect(409);
    expect(await getBalance()).toBe(500);

    await changeStatus(admin, order, "Pending", true);
    expect(await getBalance()).toBe(0);
});


/* ==================== Admin ==================== */

test("new settings change new orders only", async function () {

    const browser = await createCustomer();
    const admin = await createAdmin();
    const oldOrder = await createOrder(browser, 0, 752.84);

    const { body } = await admin.put("/api/admin/points-settings")
        .send({ isActive: true, pointsPerDinar: 2, pointsForDinar: 50 }).expect(200);

    expect(body.pointsSettings).toEqual({ isActive: true, pointsPerDinar: 2, pointsForDinar: 50 });

    await changeStatus(admin, oldOrder, "Delivered");
    expect(await getBalance()).toBe(752);

    // 100 points are 2 JOD now
    expect(await createOrder(browser, 100, 750.84)).toMatchObject({ pointsDiscount: 2, pointsEarned: 1500 });

    await admin.put("/api/admin/points-settings")
        .send({ isActive: false, pointsPerDinar: 2, pointsForDinar: 50 }).expect(200);

    expect(await createOrder(browser, 0, 752.84)).toMatchObject({ pointsEarned: 0 });
    expect((await sendOrder(browser, { points: 100, expectedTotal: 750.84 })).status).toBe(400);

    for (const wrong of [{ pointsPerDinar: 0 }, { pointsForDinar: 9 }, { pointsPerDinar: 1.5 }, { isActive: "yes" }]) {
        await admin.put("/api/admin/points-settings")
            .send({ isActive: true, pointsPerDinar: 1, pointsForDinar: 100, ...wrong }).expect(400);
    }
});

test("the admin adds and removes points with a reason", async function () {

    const browser = await createCustomer();
    const admin = await createAdmin();
    const path = `/api/admin/customers/${await getCustomerId()}/points`;

    const { body } = await admin.post(path).send({ amount: 300, reason: "Late delivery" }).expect(200);

    expect(body.balance).toBe(300);
    expect((await admin.post(path).send({ amount: -50, reason: "Mistake" }).expect(200)).body.balance).toBe(250);

    const { body: { customers } } = await admin.get("/api/admin/customers").expect(200);

    expect(customers[0].points).toBe(250);

    const { body: { logs } } = await admin.get("/api/admin/audit-log").expect(200);

    expect(logs[0]).toMatchObject({
        action: "points.change", targetName: "Ahmad Test",
        changes: { points: { from: 300, to: 250 }, reason: { to: "Mistake" } }
    });

    await admin.post(path).send({ amount: 0, reason: "Nothing" }).expect(400);
    await admin.post(path).send({ amount: 10, reason: " " }).expect(400);
    await admin.post("/api/admin/customers/nobody/points").send({ amount: 10, reason: "Gift" }).expect(404);

    // Only for the admin
    await browser.post(path).send({ amount: 1000, reason: "Gift" }).expect(403);
    await browser.put("/api/admin/points-settings").send(settings).expect(403);
});

test("a deleted account loses its points, and its order can still change", async function () {

    const browser = await createCustomer();
    const admin = await createAdmin();
    const order = await createOrder(browser, 0, 752.84);

    await changeStatus(admin, order, "Delivered");
    await browser.post("/api/account/delete").send({ password: customer.password }).expect(204);

    expect(await db.pointsChange.count()).toBe(0);

    await changeStatus(admin, order, "Shipped");
    await changeStatus(admin, order, "Delivered");
    expect(await db.pointsChange.count()).toBe(0);
});

test("the pages get the settings, and only the points of their customer", async function () {

    const browser = await createCustomer();

    await givePoints(300);
    await createCustomer({ email: "second@example.com" });

    const { text } = await browser.get("/js/server-data.js").expect(200);

    expect(text).toContain(`"pointsSettings":${JSON.stringify(settings)}`);
    expect(text).toContain(`"points":{"balance":300,`);
});
