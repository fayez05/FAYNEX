import request from "supertest";
import { beforeEach, expect, test } from "vitest";
import { app } from "../src/app.js";
import { db } from "../src/db.js";
import { addTax, calculateTotals } from "../src/prices.js";
import { createCustomer, customer } from "./customers.js";
import { resetDatabase } from "./reset-database.js";

beforeEach(resetDatabase);

const watchId = "apple-watch-ultra";

const orderData = {
    customer,
    shippingAddress: { country: "Jordan", governorate: "Amman", streetAddress: "Street 1" },
    paymentMethod: "CashOnDelivery",
    expectedSubtotal: 752.84
};

async function fillCart(browser, quantity = 1, id = watchId) {
    await browser.patch("/api/cart").send({ items: [{ id, quantity }] }).expect(200);
}

async function getStock(id = watchId) {
    return (await db.product.findUniqueOrThrow({ where: { id } })).stock;
}

async function createOrder(browser, quantity = 1) {
    await fillCart(browser, quantity);

    const { body } = await browser.post("/api/orders")
        .send({ ...orderData, expectedSubtotal: 752.84 * quantity }).expect(201);

    return body.order;
}


/* ==================== Totals ==================== */

test("calculates exact totals", function () {
    expect(calculateTotals([{ price: 752.84, quantity: 2 }], "FAYNEX10")).toEqual({
        subtotal: 1505.68, discount: 150.57, shipping: 0, tax: 186.91, total: 1355.11
    });
    expect(calculateTotals([{ price: 0.1, quantity: 3 }])).toMatchObject({ subtotal: 0.3 });
    expect([649, 0.1, 10.55].map(addTax)).toEqual([752.84, 0.12, 12.24]);
});


/* ==================== Place an Order ==================== */

test("places an order, takes the stock, and empties the cart", async function () {

    const browser = await createCustomer();
    const order = await createOrder(browser, 2);

    expect(order).toMatchObject({
        orderNumber: "FYN-1", status: "Pending", subtotal: 1505.68, tax: 207.68, total: 1505.68,
        paymentMethod: "Cash on Delivery",
        products: [{ id: watchId, name: "Apple Watch Ultra", price: 752.84, quantity: 2 }]
    });
    expect(await getStock()).toBe(18);
    expect((await browser.get("/api/cart")).body.items).toEqual([]);
    expect((await browser.get("/api/orders")).body.orders).toHaveLength(1);
});

test("a price from the browser never changes the total", async function () {

    const browser = await createCustomer();

    await browser.patch("/api/cart").send({ items: [{ id: watchId, quantity: 1, price: 1 }] }).expect(200);

    // Lying about the subtotal stops the order
    const { body } = await browser.post("/api/orders")
        .send({ ...orderData, expectedSubtotal: 1 }).expect(409);

    expect(body.error.code).toBe("CART_CHANGED");
    expect(await getStock()).toBe(20);

    const { body: { order } } = await browser.post("/api/orders")
        .send({ ...orderData, total: 1, discount: 600 }).expect(201);

    expect(order.total).toBe(752.84);
});

test("only a real coupon gives a discount", async function () {

    const browser = await createCustomer();

    await fillCart(browser);
    await browser.post("/api/orders").send({ ...orderData, coupon: "FREE100" }).expect(400);
    await browser.post("/api/orders").send({ ...orderData, coupon: "constructor" }).expect(400);

    const { body } = await browser.post("/api/orders").send({ ...orderData, coupon: "faynex10" }).expect(201);

    expect(body.order.discount).toBe(75.28);
});

test("a new price does not change old orders", async function () {

    const browser = await createCustomer();

    await createOrder(browser);
    await db.product.update({ where: { id: watchId }, data: { price: 999 } });
    await db.product.delete({ where: { id: watchId } });

    const { body } = await browser.get("/api/orders").expect(200);

    expect(body.orders[0].products[0]).toMatchObject({ name: "Apple Watch Ultra", price: 752.84 });
});

test("refuses an empty cart, a wrong address, and a hidden product", async function () {

    const browser = await createCustomer();

    await browser.post("/api/orders").send(orderData).expect(400);
    await fillCart(browser);
    await browser.post("/api/orders").send({
        ...orderData,
        shippingAddress: { ...orderData.shippingAddress, governorate: "Paris" }
    }).expect(400);

    await db.product.update({ where: { id: watchId }, data: { status: "Hidden" } });

    const { body } = await browser.post("/api/orders").send(orderData).expect(409);

    expect(body.error.code).toBe("PRODUCT_NOT_AVAILABLE");
    expect(await getStock()).toBe(20);
    expect(await db.order.count()).toBe(0);
});


/* ==================== At the Same Time ==================== */

test("only one customer can buy the last item", async function () {

    await db.product.update({ where: { id: watchId }, data: { stock: 1 } });

    const customers = await Promise.all([1, 2, 3, 4, 5].map(function (number) {
        return createCustomer({ email: `customer${number}@example.com` });
    }));

    await Promise.all(customers.map(browser => fillCart(browser)));

    const answers = await Promise.all(customers.map(function (browser) {
        return browser.post("/api/orders").send(orderData);
    }));

    expect(answers.map(answer => answer.status).sort()).toEqual([201, 409, 409, 409, 409]);
    expect(await getStock()).toBe(0);
    expect(await db.order.count()).toBe(1);
});

test("a double click makes one order", async function () {

    const browser = await createCustomer();

    await fillCart(browser);

    const answers = await Promise.all([1, 2, 3].map(() => browser.post("/api/orders").send(orderData)));

    expect(answers.map(answer => answer.status).sort()).toEqual([201, 400, 400]);
    expect(await getStock()).toBe(19);
});

test("many orders at the same moment wait, and none is refused", async function () {

    // The database takes 10 at a time, so the last one waits 2.2 seconds
    const slowOrders = Array.from({ length: 11 }, function () {
        return db.$transaction(transaction => transaction.$executeRaw`SELECT pg_sleep(2.2)`);
    });

    await expect(Promise.all(slowOrders)).resolves.toHaveLength(11);
}, 15000);

test("one account cannot fill the store with orders", async function () {

    const browser = await createCustomer();

    for (let i = 0; i < 20; i++) {
        await browser.post("/api/orders").send(orderData).expect(400);
    }

    await browser.post("/api/orders").send(orderData).expect(429);
});

test("customers with the same products in another order do not block each other", async function () {

    const first = await createCustomer();
    const second = await createCustomer({ email: "second@example.com" });
    const items = [{ id: watchId, quantity: 1 }, { id: "playstation-6", quantity: 1 }];

    await first.patch("/api/cart").send({ items }).expect(200);
    await second.patch("/api/cart").send({ items: items.toReversed() }).expect(200);

    const data = { ...orderData, expectedSubtotal: 1389.68 };
    const answers = await Promise.all([first, second].map(browser => browser.post("/api/orders").send(data)));

    expect(answers.map(answer => answer.status)).toEqual([201, 201]);
});


/* ==================== Cancel ==================== */

test("cancelling returns the stock once", async function () {

    const browser = await createCustomer();

    await createOrder(browser, 2);

    const answers = await Promise.all([1, 2].map(() => browser.post("/api/orders/FYN-1/cancel")));

    expect(answers.map(answer => answer.status).sort()).toEqual([200, 409]);
    expect(await getStock()).toBe(20);
});

test("a shipped order cannot be cancelled", async function () {

    const browser = await createCustomer();

    await createOrder(browser);
    await db.order.updateMany({ data: { status: "Shipped" } });
    await browser.post("/api/orders/FYN-1/cancel").expect(409);
    expect(await getStock()).toBe(19);
});

test("a customer cannot see or cancel the orders of others", async function () {

    const first = await createCustomer();
    const second = await createCustomer({ email: "second@example.com" });

    await createOrder(first);

    expect((await second.get("/api/orders")).body.orders).toEqual([]);
    await second.post("/api/orders/FYN-1/cancel").expect(404);
    await second.post("/api/orders/nothing/cancel").expect(404);
    await request(app).get("/api/orders").expect(401);
    await request(app).post("/api/orders").send(orderData).expect(401);
});


/* ==================== Reviews ==================== */

test("only customers who bought the product can review it", async function () {

    const buyer = await createCustomer();
    const visitor = await createCustomer({ email: "second@example.com" });
    const review = { rating: 5, comment: "Very good watch", verified: true };
    const order = await createOrder(buyer);

    const { body: refused } = await visitor.put(`/api/products/${watchId}/review`).send(review).expect(403);
    expect(refused.error.code).toBe("NOT_BOUGHT");

    await buyer.put(`/api/products/${watchId}/review`).send(review).expect(200);

    // A second review replaces the first one, and stars are enough
    const { body } = await buyer.put(`/api/products/${watchId}/review`).send({ rating: 3 }).expect(200);

    expect(body.reviews).toMatchObject([{ rating: 3, comment: "", verified: true }]);

    // A cancelled order is not a purchase, but the old review can be deleted
    await buyer.post(`/api/orders/${order.orderNumber}/cancel`).expect(200);
    await buyer.put(`/api/products/${watchId}/review`).send(review).expect(403);
    await buyer.delete(`/api/products/${watchId}/review`).expect(200);
    expect((await request(app).get("/api/reviews")).body.reviews).toHaveLength(0);
});

test("refuses wrong reviews", async function () {

    const browser = await createCustomer();

    await browser.put(`/api/products/${watchId}/review`).send({ rating: 6, comment: "Very good" }).expect(400);
    await browser.put(`/api/products/${watchId}/review`).send({ rating: 5, comment: "a".repeat(1001) }).expect(400);
    await browser.put(`/api/products/${watchId}/review`).send({ comment: "No stars" }).expect(400);
    await browser.put("/api/products/nothing/review").send({ rating: 5, comment: "Very good" }).expect(404);
    await request(app).put(`/api/products/${watchId}/review`).send({ rating: 5, comment: "Very good" }).expect(401);
});
