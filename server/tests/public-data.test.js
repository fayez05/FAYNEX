import request from "supertest";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { defaultProducts } from "../prisma/default-data.js";
import { app } from "../src/app.js";
import { db } from "../src/db.js";
import { clearPublicData } from "../src/public-data.js";
import { createAdmin, createCustomer } from "./customers.js";
import { resetDatabase } from "./reset-database.js";

// The other tests keep nothing in memory. These work like the real server.
vi.mock("../src/config.js", async function (importOriginal) {
    const { config, ...others } = await importOriginal();

    return { ...others, config: { ...config, NODE_ENV: "development" } };
});

const watchId = "apple-watch-ultra";

beforeEach(async function () {
    await resetDatabase();
    clearPublicData();
});

afterEach(function () {
    vi.useRealTimers();
    vi.restoreAllMocks();
});

// Reads the script like the browser does
async function getPageData(browser = request(app)) {
    const { text } = await browser.get("/js/server-data.js").expect(200);

    return new Function(`${text} return SERVER_DATA;`)();
}

async function getWatch(browser) {
    return (await getPageData(browser)).products.find(product => product.id === watchId);
}

test("many visitors read the products once", async function () {

    const readProducts = vi.spyOn(db.product, "findMany");

    const pages = await Promise.all(Array.from({ length: 20 }, () => getPageData()));

    expect(readProducts).toHaveBeenCalledTimes(1);
    expect(pages.every(page => page.products.length === defaultProducts.length && page.user === null)).toBe(true);
});

test("a change in the dashboard shows at once", async function () {

    const admin = await createAdmin();
    const { originalPrice, stock, ...watch } = await getWatch();

    await admin.put(`/api/admin/products/${watchId}`)
        .send({ ...watch, stock, originalPrice: originalPrice + 100 })
        .expect(200);

    expect((await getWatch()).originalPrice).toBe(originalPrice + 100);
});

test("an order and a review show at once", async function () {

    const browser = await createCustomer();
    const { price, stock } = await getWatch();

    await browser.patch("/api/cart").send({ items: [{ id: watchId, quantity: 1 }] }).expect(200);
    await getPageData();
    await browser.post("/api/orders").send({
        customer: { firstName: "Ahmad", lastName: "Test", email: "test@example.com", phone: "0791234567" },
        shippingAddress: { country: "Jordan", governorate: "Amman", streetAddress: "Street 1" },
        paymentMethod: "CashOnDelivery",
        expectedTotal: Number((price * 1.16).toFixed(2))
    }).expect(201);

    expect((await getWatch()).stock).toBe(stock - 1);

    await db.order.updateMany({ data: { status: "Delivered" } });
    await browser.put(`/api/products/${watchId}/review`).send({ rating: 5, comment: "Very good" }).expect(200);

    // Only the stars, because most pages show no reviews
    const { ratings, reviews } = await getPageData();

    expect(ratings).toEqual({ [watchId]: { average: 5, count: 1 } });
    expect(reviews).toBeUndefined();
});

test("the data of a customer is never kept for another visitor", async function () {

    const browser = await createCustomer();

    expect((await getPageData(browser)).user.email).toBe("test@example.com");
    expect((await getPageData()).user).toBeNull();
});

test("a direct change in the database shows after a minute", async function () {

    await getPageData();
    await db.product.update({ where: { id: watchId }, data: { stock: 1 } });

    expect((await getWatch()).stock).not.toBe(1);

    vi.useFakeTimers({ now: Date.now() + 61 * 1000, toFake: ["Date"] });

    expect((await getWatch()).stock).toBe(1);
});

test("a database error is not kept", async function () {

    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(db.product, "findMany").mockRejectedValueOnce(new Error("No connection"));

    expect((await getPageData()).isUnavailable).toBe(true);
    expect((await getPageData()).products).toHaveLength(defaultProducts.length);
});
