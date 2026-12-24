import request from "supertest";
import { beforeEach, expect, test } from "vitest";
import { app } from "../src/app.js";
import { db } from "../src/db.js";
import { createCustomer, logIn } from "./customers.js";
import { resetDatabase } from "./reset-database.js";

beforeEach(resetDatabase);

const watch = { id: "apple-watch-ultra", quantity: 2 };
const phone = { id: "iphone-17-pro-max", color: "Black", storage: "1TB", quantity: 1 };


/* ==================== Cart ==================== */

test("the cart is the same on another device", async function () {

    const browser = await createCustomer();

    await browser.put("/api/cart").send({ items: [watch, phone] }).expect(200);

    const { body } = await (await logIn()).get("/api/cart").expect(200);

    expect(body.items).toEqual([
        { id: watch.id, name: "Apple Watch Ultra", price: 649, image: "Apple-Watch-Ultra.jpg", quantity: 2 },
        { id: phone.id, name: "iPhone 17 Pro Max", price: 1499, image: "iphone17proMaxBlack.jpg", color: "Black", storage: "1TB", quantity: 1 }
    ]);
});

test("the price always comes from the database", async function () {

    const browser = await createCustomer();

    await browser.put("/api/cart").send({ items: [{ ...watch, price: 1 }] }).expect(200);
    await db.product.update({ where: { id: watch.id }, data: { price: 700 } });

    const { body } = await browser.get("/api/cart").expect(200);

    expect(body.items[0].price).toBe(700);
});

test("each account has its own cart", async function () {

    const first = await createCustomer();
    const second = await createCustomer({ email: "second@example.com" });

    await first.put("/api/cart").send({ items: [watch] }).expect(200);

    const { body } = await second.get("/api/cart").expect(200);

    expect(body.items).toEqual([]);
});

test("the guest cart is added to the saved cart", async function () {

    const browser = await createCustomer();

    await browser.put("/api/cart").send({ items: [watch] }).expect(200);

    const { body } = await browser.post("/api/cart/merge").send({
        items: [{ ...watch, quantity: 1 }, phone, { id: "deleted-product", quantity: 1 }]
    }).expect(200);

    expect(body.items.map(item => [item.id, item.quantity])).toEqual([[watch.id, 3], [phone.id, 1]]);
});

test("refuses wrong items and keeps the old cart", async function () {

    const browser = await createCustomer();

    await browser.put("/api/cart").send({ items: [watch] }).expect(200);

    for (const item of [
        { id: "nothing", quantity: 1 },
        { ...watch, quantity: 0 },
        { ...watch, quantity: 1.5 },
        { ...phone, color: "Pink" },
        { ...phone, storage: undefined }
    ]) {
        await browser.put("/api/cart").send({ items: [item] }).expect(400);
    }

    const { body } = await browser.get("/api/cart").expect(200);

    expect(body.items).toHaveLength(1);
});

test("saving from many pages at the same time never breaks the cart", async function () {

    const browser = await createCustomer();

    const answers = await Promise.all([1, 2, 3, 4, 5].map(function (quantity) {
        return browser.put("/api/cart").send({ items: [{ ...watch, quantity }] });
    }));

    expect(answers.map(answer => answer.status)).toEqual([200, 200, 200, 200, 200]);
    expect(await db.cartItem.count()).toBe(1);
});


/* ==================== Wishlist ==================== */

test("saves the wishlist of each account", async function () {

    const first = await createCustomer();
    const second = await createCustomer({ email: "second@example.com" });

    await first.put("/api/wishlist").send({ productIds: [watch.id, phone.id, "nothing"] }).expect(200);
    await first.put("/api/wishlist").send({ productIds: [phone.id] }).expect(200);

    expect((await first.get("/api/wishlist")).body.products).toEqual([{ id: phone.id, name: "iPhone 17 Pro Max" }]);
    expect((await second.get("/api/wishlist")).body.products).toEqual([]);
});

test("guests must log in first", async function () {
    await request(app).get("/api/cart").expect(401);
    await request(app).put("/api/cart").send({ items: [watch] }).expect(401);
    await request(app).put("/api/wishlist").send({ productIds: [] }).expect(401);
});
