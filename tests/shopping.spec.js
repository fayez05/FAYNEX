import { test, expect } from "./website.js";

/* ==================== Shopping Journey ==================== */

test("a guest creates an account and places an order", async function ({ page }) {

    const customer = {
        email: "test@example.com",
        password: `Test-${Date.now()}-a1`
    };


    /* Add a Product to the Cart */

    await page.goto("/pages/product-details.html?id=apple-watch-ultra");
    await page.locator(".add-cart-btn").click();

    await page.goto("/pages/cart.html");
    await expect(page.locator("#cart-total")).toHaveText("752.84 JOD");
    await page.locator("#checkout-btn").click();


    /* Guests Must Log In First */

    await expect(page).toHaveURL(/login\.html\?checkout=true/);
    await page.getByRole("link", { name: "Register", exact: true }).click();


    /* Create an Account */

    await page.locator("#register-first-name").fill("Ahmad");
    await page.locator("#register-last-name").fill("Test");
    await page.locator("#register-email").fill(customer.email);
    await page.locator("#register-phone").fill("0791234567");
    await page.locator("#register-password").fill(customer.password);
    await page.locator("#register-confirm-password").fill(customer.password);
    await page.locator("#register-form button[type=submit]").click();


    /* Log In */

    await expect(page.locator("#login-email")).toHaveValue(customer.email);
    await page.locator("#login-password").fill(customer.password);
    await page.locator("#login-form button[type=submit]").click();


    /* Place the Order */

    await expect(page).toHaveURL(/checkout\.html/);
    await expect(page.locator("#checkout-total")).toHaveText("752.84 JOD");

    await page.locator("#checkout-form select").nth(1).selectOption("Amman");
    await page.getByPlaceholder("Street Address").fill("Street 1");
    await page.locator("input[name=payment][value=cod]").check();
    await page.locator(".place-order").click();


    /* See the Order in the Profile */

    await expect(page.locator("#order-number")).toHaveText("#FYN-1");
    await page.getByRole("link", { name: "View My Orders" }).click();

    const order = page.locator(".order-item");

    await expect(order).toHaveCount(1);
    await expect(order).toContainText("752.84 JOD");
    await expect(order.locator(".status")).toHaveText("Pending");
});


/* ==================== Wrong Password ==================== */

test("a wrong password does not log in", async function ({ page }) {

    await page.goto("/pages/login.html");
    await page.locator("#login-email").fill("nobody@example.com");
    await page.locator("#login-password").fill("wrong-password-1");
    await page.locator("#login-form button[type=submit]").click();

    await expect(page.locator(".notification-content, .faynex-notification").first()).toBeVisible();
    await expect(page).toHaveURL(/login\.html/);
});


/* ==================== Wishlist ==================== */

test("a guest cannot save to the wishlist", async function ({ page }) {

    await page.goto("/pages/shop.html");
    await page.locator(".favorite-btn").first().click();

    await expect(page.getByText("Please log in to save products to your wishlist.")).toBeVisible();
    await expect(page.locator(".favorite-btn.is-favorite")).toHaveCount(0);
});
