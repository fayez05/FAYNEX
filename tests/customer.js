/* ==================================================
   CUSTOMER STEPS
   Steps that more than one test needs.
================================================== */

import { expect } from "@playwright/test";

export const customer = {
    email: "test@example.com",
    password: `Test-${Date.now()}-a1`
};


/* ==================== Create an Account and Log In ==================== */

// Starts from the Register page
export async function registerAndLogIn(page) {

    await page.locator("#register-first-name").fill("Ahmad");
    await page.locator("#register-last-name").fill("Test");
    await page.locator("#register-email").fill(customer.email);
    await page.locator("#register-phone").fill("0791234567");
    await page.locator("#register-password").fill(customer.password);
    await page.locator("#register-confirm-password").fill(customer.password);
    await page.locator("#register-form button[type=submit]").click();

    await expect(page.locator("#login-email")).toHaveValue(customer.email);
    await page.locator("#login-password").fill(customer.password);
    await page.locator("#login-form button[type=submit]").click();
    await expect(page).not.toHaveURL(/login\.html/);
}


// Confirms the question, and ends on the Login page
export async function logOut(page) {

    if (!page.url().includes("/dashboard/")) {
        await page.goto("/pages/profile.html");
    }

    await page.locator("#logout-link, .sidebar .logout a").click();
    await page.getByRole("button", { name: "Log Out" }).click();

    await expect(page).toHaveURL(/login\.html/);
}


/* ==================== Add to Cart ==================== */

// Adding a product opens the cart
export async function addToCart(page, productId = "apple-watch-ultra") {
    await page.goto(`/pages/product-details.html?id=${productId}`);
    await page.locator(".add-cart-btn").click();

    await expect(page).toHaveURL(/cart\.html/);
}


/* ==================== Place an Order ==================== */

export async function fillAddress(page) {
    await page.locator("#checkout-form select").nth(1).selectOption("Amman");
    await page.locator("#checkout-form [name=streetAddress]").fill("Street 1");
}

// Starts from the Checkout page, and pays on delivery
export async function placeOrder(page) {

    await fillAddress(page);
    await page.locator("input[name=payment][value=cod]").check();
    await page.locator(".place-order").click();

    await expect(page.locator("#order-number")).toHaveText(/^#?FYN-1$/);
}


/* ==================== Customer With One Order ==================== */

export async function createCustomerWithOrder(page) {

    await page.goto("/pages/register.html");
    await registerAndLogIn(page);

    await addToCart(page);

    await page.goto("/pages/checkout.html");
    await placeOrder(page);
}


/* ==================== Admin ==================== */

// The demo dashboard is open. With the server it needs an admin account.
export async function openDashboard(page, file) {

    if (process.env.WITH_SERVER) {
        const { createFirstAdmin } = await import("../server/src/users.js");
        const admin = { email: "admin@example.com", password: customer.password };

        await createFirstAdmin(admin.email, admin.password);
        expect((await page.request.post("/api/auth/login", { data: admin })).ok()).toBe(true);
    }

    await page.goto(`/dashboard/${file}`);
}

// An admin cannot open the store, so the dashboard tests leave the account first
export async function leaveDashboard(page) {
    if (process.env.WITH_SERVER) {
        expect((await page.request.post("/api/auth/logout")).ok()).toBe(true);
    }
}

// Starts anywhere, and ends on the Orders page of the dashboard
export async function changeOrderStatus(page, status) {
    await openDashboard(page, "orders.html");
    await page.locator("#orders-body .edit-btn").first().click();
    await page.locator("#order-status-select").selectOption(status);
    await page.getByRole("button", { name: "Save Status" }).click();
    await expect(page.locator("#admin-modal")).toHaveCount(0);
}

export async function logInAsCustomer(page) {
    if (process.env.WITH_SERVER) {
        expect((await page.request.post("/api/auth/login", { data: customer })).ok()).toBe(true);
    }
}


/* ==================== Product Stock ==================== */

export function getStock(page, productId) {
    return page.evaluate(id => window.getProductById(id).stock, productId);
}
