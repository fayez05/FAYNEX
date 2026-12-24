import { test, expect } from "./website.js";
import { createCustomerWithOrder, getStock, placeOrder, registerAndLogIn } from "./customer.js";

/* ==================== Shopping Journey ==================== */

test("a guest creates an account and places an order", async function ({ page }) {

    await page.goto("/pages/product-details.html?id=apple-watch-ultra");
    await page.locator(".add-cart-btn").click();

    await page.goto("/pages/cart.html");
    await expect(page.locator("#cart-total")).toHaveText("752.84 JOD");
    await page.locator("#checkout-btn").click();

    // Guests must log in first, then they return to the checkout
    await expect(page).toHaveURL(/login\.html\?checkout=true/);
    await page.getByRole("link", { name: "Register", exact: true }).click();
    await registerAndLogIn(page);

    await expect(page).toHaveURL(/checkout\.html/);
    await expect(page.locator("#checkout-total")).toHaveText("752.84 JOD");
    await expect(page.locator("#checkout-discount-row")).toBeHidden();
    await placeOrder(page);

    await page.getByRole("link", { name: "View My Orders" }).click();

    const order = page.locator(".order-item");

    await expect(order).toHaveCount(1);
    await expect(order).toContainText("752.84 JOD");
    await expect(order.locator(".status")).toHaveText("Pending");
});


/* ==================== Cart ==================== */

test("the cart changes the quantity and uses the coupon", async function ({ page }) {

    await page.goto("/pages/product-details.html?id=apple-watch-ultra");
    await page.locator(".add-cart-btn").click();
    await page.goto("/pages/cart.html");

    await page.getByLabel("Increase quantity").click();
    await expect(page.locator("#cart-subtotal")).toHaveText("1,298.00 JOD");

    await page.locator("#coupon-code").fill("WRONG");
    await page.locator("#apply-coupon").click();
    await expect(page.locator("#cart-total")).toHaveText("1,505.68 JOD");
    await expect(page.locator("#discount-row")).toBeHidden();

    // 1,298.00 - 10% + 16% tax
    await page.locator("#coupon-code").fill("FAYNEX10");
    await page.locator("#apply-coupon").click();
    await expect(page.locator("#discount-row")).toBeVisible();
    await expect(page.locator("#cart-discount")).toHaveText("-129.80 JOD");
    await expect(page.locator("#cart-total")).toHaveText("1,355.11 JOD");

    await page.locator("#clear-coupon").click();
    await page.getByLabel("Decrease quantity").click();
    await expect(page.locator("#cart-total")).toHaveText("752.84 JOD");

    // Only 20 are in stock
    await page.getByLabel("Product quantity").fill("50");
    await page.getByLabel("Product quantity").press("Tab");
    await expect(page.getByLabel("Product quantity")).toHaveValue("20");

    await page.getByLabel("Remove product").click();
    await expect(page.locator("#cart-total")).toHaveText("0.00 JOD");
});


/* ==================== Options Window ==================== */

test("a product with options asks for them before the cart", async function ({ page }) {

    await page.goto("/pages/shop.html");
    await page.locator(".product-card").filter({ hasText: "iPhone" }).first()
        .getByText("Add to Cart").click();

    const optionsWindow = page.locator(".options-window");

    await expect(optionsWindow).toBeVisible();
    await optionsWindow.locator(".options-storage button").last().click();

    const price = await optionsWindow.locator(".options-price").textContent();

    await optionsWindow.locator(".options-add-btn").click();
    await expect(optionsWindow).toBeHidden();

    await page.goto("/pages/cart.html");
    expect(parseFloat((await page.locator("#cart-subtotal").textContent()).replace(",", "")))
        .toBe(parseFloat(price.replace(",", "")));
});


/* ==================== Cancel an Order ==================== */

test("cancelling an order returns the stock", async function ({ page }) {

    await createCustomerWithOrder(page);
    await page.goto("/pages/profile.html#orders");
    expect(await getStock(page, "apple-watch-ultra")).toBe(19);

    await page.locator(".details-btn").click();
    await expect(page.locator(".order-modal").first()).toContainText("Apple Watch");
    await page.keyboard.press("Escape");

    await page.locator(".cancel-order-btn").click();
    await page.locator(".order-modal").getByRole("button", { name: "Yes, Cancel" }).click();

    await expect(page.locator(".order-item .status")).toHaveText("Cancelled");
    expect(await getStock(page, "apple-watch-ultra")).toBe(20);
});


/* ==================== Reviews ==================== */

test("a customer writes and deletes a review", async function ({ page }) {

    await createCustomerWithOrder(page);
    await page.goto("/pages/product-details.html?id=apple-watch-ultra");

    await page.getByLabel("4 stars").click();
    await page.locator("#review-comment").fill("Very good watch");
    await page.locator("#review-submit-btn").click();

    await expect(page.locator("#reviews-average")).toHaveText("4.0");
    await expect(page.locator("#reviews-list")).toContainText("Very good watch");
    await expect(page.locator("#reviews-list")).toContainText("Verified Purchase");

    await page.locator("#review-delete-btn").click();
    await expect(page.locator("#reviews-list")).not.toContainText("Very good watch");
});


/* ==================== Edit Profile ==================== */

test("a customer edits the profile", async function ({ page }) {

    await page.goto("/pages/register.html");
    await registerAndLogIn(page);
    await page.goto("/pages/profile.html");

    await page.locator("#tab-settings").click();
    await page.locator("#edit-first-name").fill("Omar");
    await page.locator("#profile-edit-form button[type=submit]").click();

    await expect(page.locator("#profile-full-name")).toHaveText("Omar Test");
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


/* ==================== Contact ==================== */

test("a visitor sends a message", async function ({ page }) {

    await page.goto("/pages/contact.html");
    await page.locator("#contact-name").fill("Ahmad Test");
    await page.locator("#contact-email").fill("test@example.com");
    await page.locator("#contact-subject").fill("Delivery");
    await page.locator("#contact-message").fill("How long is the delivery?");
    await page.locator("#contact-form button[type=submit]").click();

    await expect(page.getByText("We received your message")).toBeVisible();
    await expect(page.locator("#contact-message")).toHaveValue("");
});
