import { test, expect, db, openNewDevice } from "./database.js";

/* ==================== Products From the Database ==================== */

test("the pages show the products of the database", async function ({ page }) {

    await db.product.update({
        where: { id: "apple-watch-ultra" },
        data: { name: "Apple Watch From Database", price: 500 }
    });

    await page.goto("/");
    await expect(page.locator(".product-card").first()).toContainText("iPhone 17 Pro Max");

    await page.goto("/pages/shop.html");
    await expect(page.locator(".product-card")).toHaveCount(8);

    const card = page.locator(".product-card").filter({ hasText: "Apple Watch From Database" });

    await expect(card.locator(".price")).toHaveText("580.00 JOD");
    await card.locator("h3 a").click();
    await expect(page.locator(".product-right h1")).toHaveText("Apple Watch From Database");
});


/* ==================== Hidden and Sold Out ==================== */

test("the shop hides hidden products and stops sold out ones", async function ({ page }) {

    await db.product.update({ where: { id: "playstation-6" }, data: { status: "Hidden" } });
    await db.product.update({ where: { id: "samsung-oled-tv" }, data: { stock: 0 } });

    await page.goto("/pages/shop.html");

    await expect(page.locator(".product-card")).toHaveCount(7);
    await expect(page.locator(".product-card").filter({ hasText: "Samsung OLED TV" })
        .locator(".cart-btn")).toHaveText("Out of Stock");
});


/* ==================== Page Not Found ==================== */

test("a wrong link opens the not found page", async function ({ request, browser }) {

    const response = await request.get("/pages/nothing.html");

    expect(response.status()).toBe(404);

    // A new page, because the shared one does not allow a 404
    const page = await openNewDevice(browser);

    await page.goto(response.url());
    await expect(page.locator("[data-root-link]").first()).toHaveAttribute("href", /^\//);
    await page.context().close();
});
