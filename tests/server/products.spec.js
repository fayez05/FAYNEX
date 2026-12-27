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
    await expect(page.locator(".product-card")).toHaveCount(54);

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

    await expect(page.locator(".product-card").filter({ hasText: "PlayStation 6" })).toHaveCount(0);
    await expect(page.locator(".product-card").filter({ hasText: "Samsung OLED TV" })
        .locator(".cart-btn")).toHaveText("Out of Stock");
});


/* ==================== Models ==================== */

test("a customer chooses between the models of a product", async function ({ page }) {

    // The first products are the models of one phone in this test
    for (const [id, modelName, arabicName] of [["iphone-17-pro-max", "Pro Max", "برو ماكس"], ["samsung-galaxy-s26", "Basic", "العادي"]]) {
        const { translations } = await db.product.findUniqueOrThrow({ where: { id } });

        await db.product.update({
            where: { id },
            data: { modelGroup: "Phone", modelName, translations: { ar: { ...translations.ar, modelName: arabicName } } }
        });
    }

    await page.goto("/pages/product-details.html?id=iphone-17-pro-max");

    // The cheapest is first
    const models = page.locator("#models a");
    await expect(models).toHaveText(["Basic", "Pro Max"]);
    await expect(models.last()).toHaveAttribute("aria-current", "true");

    await models.first().click();
    await expect(page.locator(".product-right h1")).toHaveText("Samsung Galaxy S26");
    await expect(page.locator(".product-right .price")).toHaveText("810.84 JOD");

    // Alone, without other models
    await page.goto("/pages/product-details.html?id=macbook-pro-m5");
    await expect(page.locator("#model-option")).toBeHidden();

    // The same choice in the window of the shop
    await page.goto("/pages/shop.html");
    await page.locator(".product-card").filter({ hasText: "iPhone 17 Pro Max" }).locator(".cart-btn").click();

    const optionsWindow = page.locator(".options-window");
    await optionsWindow.getByRole("button", { name: "Basic" }).click();
    await expect(optionsWindow).toHaveCount(1);
    await expect(optionsWindow.locator("h2")).toHaveText("Samsung Galaxy S26");
    await optionsWindow.locator(".options-add-btn").click();

    await expect(page).toHaveURL(/cart\.html/);
    await expect(page.locator(".cart-product")).toContainText("Samsung Galaxy S26");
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
