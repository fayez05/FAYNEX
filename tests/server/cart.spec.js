import { test, expect, openNewDevice } from "./database.js";
import { customer, registerAndLogIn } from "../customer.js";

const watchPage = "/pages/product-details.html?id=apple-watch-ultra";

async function logInAgain(page, website) {
    await page.goto(new URL("/pages/login.html", website).href);
    await page.locator("#login-email").fill(customer.email);
    await page.locator("#login-password").fill(customer.password);
    await page.locator("#login-form button[type=submit]").click();
    await expect(page).toHaveURL(/profile\.html/);
}


/* ==================== Guest Cart ==================== */

test("the guest cart moves to the account and to other devices", async function ({ page, browser }) {

    await page.goto(watchPage);
    await page.locator(".add-cart-btn").click();
    await page.goto("/pages/register.html");
    await registerAndLogIn(page);

    // The cart is in the account now, not in the browser
    await expect(page.locator(".cart-count").first()).toHaveText("1");
    expect(await page.evaluate(() => localStorage.getItem("faynexCart"))).toBeNull();

    const laptop = await openNewDevice(browser);

    await logInAgain(laptop, page.url());
    await laptop.goto(new URL("/pages/cart.html", page.url()).href);
    await expect(laptop.locator("#cart-total")).toHaveText("752.84 JOD");


    /* A Change on One Device Appears on the Other */

    const saved = laptop.waitForResponse("**/api/cart");

    await laptop.getByLabel("Increase quantity").click();
    await saved;
    await page.goto("/pages/cart.html");
    await expect(page.locator("#cart-total")).toHaveText("1,505.68 JOD");
    await laptop.context().close();


    /* The Cart Leaves With the Account */

    await page.goto("/pages/profile.html");
    await page.locator("#logout-link").click();
    await expect(page).toHaveURL(/login\.html/);
    await expect(page.locator(".cart-count").first()).toHaveText("0");
});


/* ==================== Fast Customer ==================== */

test("a change is not lost when the customer leaves the page fast", async function ({ page, database }) {

    await page.goto("/pages/register.html");
    await registerAndLogIn(page);
    await page.goto(watchPage);

    // The first save never arrives
    await page.route("**/api/cart", route => route.abort(), { times: 1 });
    await page.locator(".add-cart-btn").click();
    await page.goto("/pages/cart.html");

    await expect(page.locator("#cart-total")).toHaveText("752.84 JOD");
    await expect.poll(() => database.cartItem.count()).toBe(1);

    // Buy Now opens the checkout right after saving
    await page.goto("/pages/product-details.html?id=playstation-6");
    await page.locator(".buy-btn").click();
    await expect(page).toHaveURL(/checkout\.html/);
    await expect(page.locator("#checkout-subtotal")).toHaveText("1,198.00 JOD");
    await expect.poll(() => database.cartItem.count()).toBe(2);
});


/* ==================== Two Tabs ==================== */

test("two open tabs do not delete the products of each other", async function ({ page, database }) {

    await page.goto("/pages/register.html");
    await registerAndLogIn(page);

    // Both tabs open before anything is in the cart
    const secondTab = await page.context().newPage();

    await page.goto(watchPage);
    await secondTab.goto(new URL("/pages/product-details.html?id=playstation-6", page.url()).href);

    await page.locator(".add-cart-btn").click();
    await expect.poll(() => database.cartItem.count()).toBe(1);
    await secondTab.locator(".add-cart-btn").click();
    await expect.poll(() => database.cartItem.count()).toBe(2);

    // The second tab learns about the product of the first one
    await expect(secondTab.locator(".cart-count").first()).toHaveText("2");
});

test("the cart and checkout pages show what the other tab added", async function ({ page, database }) {

    await page.goto("/pages/register.html");
    await registerAndLogIn(page);
    await page.goto(watchPage);
    await page.locator(".add-cart-btn").click();
    await expect.poll(() => database.cartItem.count()).toBe(1);

    const checkoutTab = await page.context().newPage();

    await checkoutTab.goto(new URL("/pages/checkout.html", page.url()).href);
    await expect(checkoutTab.locator("#checkout-subtotal")).toHaveText("649.00 JOD");
    await page.goto("/pages/cart.html");

    // Another device adds a product
    const { id: userId } = await database.user.findFirstOrThrow();

    await database.cartItem.create({ data: { userId, productId: "playstation-6", quantity: 1 } });

    // 2 x 649 + 549
    await page.getByLabel("Increase quantity").first().click();
    await expect(page.locator("#cart-subtotal")).toHaveText("1,847.00 JOD");

    // 3 x 649 + 549
    await checkoutTab.evaluate("saveCart([{ ...getCart()[0], quantity: 3 }])");
    await expect(checkoutTab.locator("#checkout-subtotal")).toHaveText("2,496.00 JOD");
});

test("a product the store refuses does not stay in the cart", async function ({ page, database }) {

    await page.goto("/pages/register.html");
    await registerAndLogIn(page);
    await page.goto(watchPage);

    // The admin deletes the product while the page is open
    await database.product.delete({ where: { id: "apple-watch-ultra" } });
    await page.locator(".add-cart-btn").click();

    await expect(page.getByText("This product is not available anymore.")).toBeVisible();
    await expect(page.locator(".cart-count").first()).toHaveText("0");
});


/* ==================== Wishlist ==================== */

test("each account has its own wishlist", async function ({ page, database }) {

    await page.goto("/pages/register.html");
    await registerAndLogIn(page);
    await page.goto("/pages/shop.html");
    await page.locator(".product-card").filter({ hasText: "PlayStation 6" })
        .locator(".favorite-btn").click();
    await expect.poll(() => database.wishlistItem.count()).toBe(1);

    await page.goto("/pages/profile.html#wishlist");
    await expect(page.locator("#wishlist-container .product-card")).toHaveCount(1);
    await expect(page.locator("#stat-wishlist")).toHaveText("1");


    /* Another Account in the Same Browser */

    await page.locator("#logout-link").click();
    await expect(page).toHaveURL(/login\.html/);
    await database.user.update({ where: { email: customer.email }, data: { email: "first@example.com" } });

    await page.goto("/pages/register.html");
    await registerAndLogIn(page);
    await page.goto("/pages/profile.html#wishlist");
    await expect(page.locator("#empty-wishlist")).toBeVisible();


    /* Remove */

    await page.goto("/pages/shop.html");

    const heart = page.locator(".product-card").filter({ hasText: "PlayStation 6" }).locator(".favorite-btn");

    await heart.click();
    await expect.poll(() => database.wishlistItem.count()).toBe(2);
    await heart.click();
    await expect.poll(() => database.wishlistItem.count()).toBe(1);
});
