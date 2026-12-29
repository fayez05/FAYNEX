import request from "supertest";
import { beforeEach, expect, test, vi } from "vitest";
import { defaultProducts } from "../prisma/default-data.js";
import { app } from "../src/app.js";
import { db } from "../src/db.js";
import { createCustomer } from "./customers.js";
import { resetDatabase } from "./reset-database.js";

beforeEach(resetDatabase);


/* ==================== Products ==================== */

test("sends the products in the store order", async function () {

    const { body } = await request(app).get("/api/products").expect(200);

    expect(body.products).toHaveLength(defaultProducts.length);
    expect(body.products[0]).toMatchObject({
        id: "iphone-17-pro-max",
        categoryName: "Smartphones",
        price: 1099,
        stock: 120,
        optionNames: ["Storage"],
        specifications: expect.arrayContaining([{ name: "Processor", value: "Apple A19 Pro" }])
    });
    expect(body.products[0].variants).toHaveLength(12);
    expect(body.products[0].variants[2])
        .toEqual({ color: "Silver", option: "1TB", price: 1499, originalPrice: 1499, stock: 10 });
});

test("sends one product", async function () {

    const { body } = await request(app).get("/api/products/apple-watch-ultra").expect(200);

    expect(body.product).toMatchObject({ name: "Apple Watch Ultra", price: 649 });
});

test("does not send hidden products", async function () {

    await db.product.update({ where: { id: "playstation-6" }, data: { status: "Hidden" } });

    const { body } = await request(app).get("/api/products").expect(200);

    expect(body.products.map(product => product.id)).not.toContain("playstation-6");
    await request(app).get("/api/products/playstation-6").expect(404);
});

test("sends the categories", async function () {

    const { body } = await request(app).get("/api/categories").expect(200);

    expect(body.categories).toHaveLength(6);
});

test("the database refuses a negative stock", async function () {
    await expect(db.product.update({
        where: { id: "playstation-6" },
        data: { stock: -1 }
    })).rejects.toThrow();
    await expect(db.productVariant.updateMany({ data: { stock: -1 } })).rejects.toThrow();
});


/* ==================== Errors ==================== */

test("all errors have the same shape", async function () {

    const missingProduct = await request(app).get("/api/products/nothing").expect(404);
    const missingRoute = await request(app).get("/api/nothing").expect(404);
    const wrongJson = await request(app).post("/api/products")
        .type("json").send("{ wrong").expect(400);

    [missingProduct, missingRoute, wrongJson].forEach(function ({ body }) {
        expect(body).toEqual({
            error: { code: expect.any(String), message: expect.any(String) }
        });
    });
});

test("a zero byte is a wrong request, not a server error", async function () {

    await request(app).get("/api/products/a%00").expect(400);

    const { body } = await request(app).post("/api/auth/login")
        .send({ email: "a\0@example.com", password: "wrong-password" }).expect(400);

    expect(body.error.code).toBe("BAD_REQUEST");
});


/* ==================== Website ==================== */

test("gives the pages their data", async function () {

    await db.product.update({
        where: { id: "playstation-6" },
        data: { name: "</script><script>alert(1)</script>" }
    });

    const { text } = await request(app).get("/js/server-data.js").expect(200);

    expect(text).toMatch(/^const SERVER_DATA = \{ .*"products":\[\{/);
    expect(text).not.toContain("</script>");
});

test("sends the pages, and never the server files", async function () {

    await request(app).get("/").expect(200).expect("Content-Type", /html/);
    await request(app).get("/pages/shop.html").expect(200);

    for (const file of ["/server/.env.example", "/server/src/app.js", "/package.json", "/.git/config", "/js/../package.json"]) {
        await request(app).get(file).expect(404).expect("Content-Type", /html/);
    }
});

test("search engines get their files", async function () {
    await request(app).get("/robots.txt").expect(200, /Sitemap: https:/);
    await request(app).get("/sitemap.xml").expect(200).expect("Content-Type", /xml/);
});

test("without the database, a logged in customer still gets a page", async function () {

    const browser = await createCustomer();
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const session = vi.spyOn(db.session, "findUnique").mockRejectedValue(new Error("No database"));

    await browser.get("/pages/shop.html").expect(200).expect("Content-Type", /html/);
    await browser.get("/").expect(200).expect("Content-Type", /html/);
    await browser.get("/dashboard/dashboard.html").expect(302);
    expect((await browser.get("/js/server-data.js").expect(200)).text).toContain('"isUnavailable":true');

    session.mockRestore();
    log.mockRestore();
});

test("checks the server and the database", async function () {
    await request(app).get("/api/health").expect(200, { status: "ok" });
});
