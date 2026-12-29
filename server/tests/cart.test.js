import request from "supertest";
import { beforeEach, expect, test } from "vitest";
import { app } from "../src/app.js";
import { db } from "../src/db.js";
import { createCustomer, logIn } from "./customers.js";
import { resetDatabase } from "./reset-database.js";

beforeEach(resetDatabase);

const watch = { id: "apple-watch-ultra", quantity: 2 };
const phone = { id: "iphone-17-pro-max", color: "Black", option: "1TB", quantity: 1 };


/* ==================== Cart ==================== */

test("the cart is the same on another device", async function () {

    const browser = await createCustomer();

    await browser.patch("/api/cart").send({ items: [watch, phone] }).expect(200);

    const { body } = await (await logIn()).get("/api/cart").expect(200);

    expect(body.items).toMatchObject([
        { id: watch.id, name: "Apple Watch Ultra", price: 649, image: "Apple-Watch-Ultra.jpg", quantity: 2 },
        { id: phone.id, name: "iPhone 17 Pro Max", price: 1499, image: "iphone17proMaxBlack.jpg", color: "Black", option: "1TB", quantity: 1 }
    ]);
});

test("the price always comes from the database", async function () {

    const browser = await createCustomer();

    await browser.patch("/api/cart").send({ items: [{ ...watch, price: 1 }] }).expect(200);
    await db.product.update({ where: { id: watch.id }, data: { price: 700 } });

    const { body } = await browser.get("/api/cart").expect(200);

    expect(body.items[0].price).toBe(700);
});

test("each account has its own cart", async function () {

    const first = await createCustomer();
    const second = await createCustomer({ email: "second@example.com" });

    await first.patch("/api/cart").send({ items: [watch] }).expect(200);

    const { body } = await second.get("/api/cart").expect(200);

    expect(body.items).toEqual([]);
});

test("the guest cart is added to the saved cart", async function () {

    const browser = await createCustomer();

    await browser.patch("/api/cart").send({ items: [watch] }).expect(200);

    const { body } = await browser.post("/api/cart/merge").send({
        items: [{ ...watch, quantity: 1 }, phone, { id: "deleted-product", quantity: 1 }]
    }).expect(200);

    expect(body.items.map(item => [item.id, item.quantity])).toEqual([[watch.id, 3], [phone.id, 1]]);
});

test("refuses wrong items and keeps the old cart", async function () {

    const browser = await createCustomer();

    await browser.patch("/api/cart").send({ items: [watch] }).expect(200);

    for (const item of [
        { id: "nothing", quantity: 1 },
        { ...watch, quantity: -1 },
        { ...watch, quantity: 1.5 },
        { ...phone, color: "Pink" },
        { ...phone, option: "4TB" },
        { ...phone, option: undefined },
        { ...watch, color: "Black" }
    ]) {
        await browser.patch("/api/cart").send({ items: [item] }).expect(400);
    }

    const { body } = await browser.get("/api/cart").expect(200);

    expect(body.items).toHaveLength(1);
});

test("the cart never has more than the stock", async function () {

    const browser = await createCustomer();
    const send = quantity => browser.patch("/api/cart").send({ items: [{ ...watch, quantity }] });

    await db.product.update({ where: { id: watch.id }, data: { stock: 3 } });
    expect((await send(4).expect(409)).body.error).toMatchObject({
        code: "NOT_ENOUGH_STOCK", message: "Only 3 of Apple Watch Ultra left in stock."
    });
    await send(2).expect(200);

    // The guest cart adds only what is left
    const { body } = await browser.post("/api/cart/merge").send({ items: [{ ...watch, quantity: 2 }] }).expect(200);
    expect(body.items[0].quantity).toBe(3);

    // Somebody bought them: the cart can still get smaller
    await db.product.update({ where: { id: watch.id }, data: { stock: 1 } });
    await send(2).expect(200);
});

test("two open pages do not delete the products of each other", async function () {

    const browser = await createCustomer();

    await browser.patch("/api/cart").send({ items: [watch] }).expect(200);
    await browser.patch("/api/cart").send({ items: [phone] }).expect(200);

    const { body } = await browser.patch("/api/cart").send({ items: [{ ...watch, quantity: 0 }] }).expect(200);

    expect(body.items.map(item => item.id)).toEqual([phone.id]);
});

test("a product with options that are not sold anymore can be removed", async function () {

    const browser = await createCustomer();

    await browser.patch("/api/cart").send({ items: [phone] }).expect(200);
    await db.productVariant.deleteMany({ where: { productId: phone.id, color: phone.color, option: phone.option } });

    // It does not stop other products
    await browser.patch("/api/cart").send({ items: [watch] }).expect(200);
    await browser.patch("/api/cart").send({ items: [{ ...phone, quantity: 0 }] }).expect(200);
    expect(await db.cartItem.count()).toBe(1);
});

test("a hidden product cannot be added", async function () {

    const browser = await createCustomer();

    await db.product.update({ where: { id: watch.id }, data: { status: "Hidden" } });

    await browser.patch("/api/cart").send({ items: [watch] }).expect(400);

    const cart = await browser.post("/api/cart/merge").send({ items: [watch] }).expect(200);
    const wishlist = await browser.patch("/api/wishlist").send({ products: [{ id: watch.id, quantity: 1 }] }).expect(200);

    expect(cart.body.items).toEqual([]);
    expect(wishlist.body.products).toEqual([]);
});

test("saving from many pages at the same time never breaks the cart", async function () {

    const browser = await createCustomer();

    const answers = await Promise.all([1, 2, 3, 4, 5].map(function (quantity) {
        return browser.patch("/api/cart").send({ items: [{ ...watch, quantity }] });
    }));

    expect(answers.map(answer => answer.status)).toEqual([200, 200, 200, 200, 200]);
    expect(await db.cartItem.count()).toBe(1);
});


/* ==================== Wishlist ==================== */

test("saves the wishlist of each account", async function () {

    const first = await createCustomer();
    const second = await createCustomer({ email: "second@example.com" });

    await first.patch("/api/wishlist").send({
        products: [{ id: watch.id, quantity: 1 }, { id: phone.id, quantity: 1 }, { id: "nothing", quantity: 1 }]
    }).expect(200);
    await first.patch("/api/wishlist").send({ products: [{ id: watch.id, quantity: 0 }] }).expect(200);

    expect((await first.get("/api/wishlist")).body.products).toMatchObject([{ id: phone.id, name: "iPhone 17 Pro Max", translations: { ar: { name: "آيفون 17 برو ماكس" } } }]);
    expect((await second.get("/api/wishlist")).body.products).toEqual([]);
});

test("guests must log in first", async function () {
    await request(app).get("/api/cart").expect(401);
    await request(app).patch("/api/cart").send({ items: [watch] }).expect(401);
    await request(app).patch("/api/wishlist").send({ products: [] }).expect(401);
});
