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


/* ==================== Place an Order ==================== */

export async function fillAddress(page) {
    await page.locator("#checkout-form select").nth(1).selectOption("Amman");
    await page.getByPlaceholder("Street Address").fill("Street 1");
}

// Starts from the Checkout page, and pays on delivery
export async function placeOrder(page) {

    await fillAddress(page);
    await page.locator("input[name=payment][value=cod]").check();
    await page.locator(".place-order").click();

    await expect(page.locator("#order-number")).toHaveText("#FYN-1");
}


/* ==================== Customer With One Order ==================== */

export async function createCustomerWithOrder(page) {

    await page.goto("/pages/register.html");
    await registerAndLogIn(page);

    await page.goto("/pages/product-details.html?id=apple-watch-ultra");
    await page.locator(".add-cart-btn").click();

    await page.goto("/pages/checkout.html");
    await placeOrder(page);
}


/* ==================== Product Stock ==================== */

export function getStock(page, productId) {
    return page.evaluate(id => window.getProductById(id).stock, productId);
}
