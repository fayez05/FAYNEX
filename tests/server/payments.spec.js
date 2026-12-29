import { test as base, expect } from "./database.js";
import { addToCart, fillAddress, logInAsCustomer, openDashboard, leaveDashboard, registerAndLogIn } from "../customer.js";
import { startFakePaytabs } from "./fake-paytabs.js";

const test = base.extend({
    paytabs: async function ({}, use) {
        const paytabs = await startFakePaytabs();
        await use(paytabs);
        await paytabs.stop();
    }
});

// Every test goes through the store, PayTabs, and the dashboard
test.describe.configure({ timeout: 60000 });

const title = page => page.locator("#complete-title");

// Ends on the page of PayTabs
async function orderWithCard(page) {
    await page.goto("/pages/register.html");
    await registerAndLogIn(page);
    await addToCart(page);
    await page.goto("/pages/checkout.html");

    // No real card is ever asked for
    await expect(page.locator("#card-details")).toBeHidden();
    await expect(page.locator("#test-payment")).toContainText("do not use a real card");

    await fillAddress(page);
    await page.locator(".place-order").click();
    await expect(page.locator("h1")).toHaveText("752.84 JOD");
}


test("a customer pays with a card, and cancelling returns the money", async function ({ page, paytabs }) {

    await orderWithCard(page);
    await page.getByRole("link", { name: "Pay" }).click();

    await expect(page).toHaveURL(/order-complete\.html\?order=FYN-1/);
    await expect(title(page)).toHaveText("Order Placed Successfully!");
    await expect(page.locator("#complete-text")).toContainText("Your payment was received");
    await expect(page.locator("#pay-again")).toBeHidden();

    await page.goto("/pages/profile.html#orders");
    await expect(page.locator("#orders-container")).toContainText("Payment: Paid");
    await expect(page.locator(".pay-btn")).toHaveCount(0);

    await page.getByRole("button", { name: "Cancel Order" }).click();
    await expect(page.locator("#cancel-confirm-text")).toContainText("The full amount goes back to your card.");
    await page.getByRole("button", { name: "Yes, Cancel" }).click();
    await expect(page.locator("#orders-container")).toContainText("Payment: Refunded");

    expect(paytabs.transactions.map(({ tran_type }) => tran_type)).toEqual(["sale", "refund"]);
});


test("a refused card can be tried again from the order", async function ({ page, paytabs }) {

    await orderWithCard(page);
    await page.getByRole("link", { name: "Refuse" }).click();

    // The page asks PayTabs 3 times, with 2 seconds between them
    await expect(title(page)).toHaveText("Payment Not Completed", { timeout: 15000 });
    await expect(page.locator("#complete-text")).toHaveText(/^Pay before \d\d:\d\d [AP]M, or the order is cancelled\.$/i);

    // The customer left the page of PayTabs, and pays from the profile
    await page.locator("#pay-again").click();
    await expect(page.locator("h1")).toHaveText("752.84 JOD");
    await page.goto("/pages/profile.html#orders");
    await expect(page.locator("#orders-container")).toContainText("Payment: Unpaid");
    await page.getByRole("button", { name: "Pay Now" }).click();
    await page.getByRole("link", { name: "Pay" }).click();
    await expect(title(page)).toHaveText("Order Placed Successfully!");

    expect(paytabs.transactions.map(({ payment_result }) => payment_result.response_status)).toEqual(["D", "A"]);
});


test("the admin ships a card order only after the payment", async function ({ page, paytabs }) {

    await orderWithCard(page);

    const options = page.locator("#order-status-select option");
    const openEditor = async function () {
        await openDashboard(page, "orders.html");
        await page.locator("#orders-body .edit-btn").click();
    };

    await openEditor();
    await expect(page.locator("#orders-body")).toContainText("Card · Unpaid");
    await expect(options).toHaveText(["Pending", "Cancelled"]);

    await leaveDashboard(page);
    await logInAsCustomer(page);
    await page.goto("/pages/profile.html#orders");
    await page.getByRole("button", { name: "Pay Now" }).click();
    await page.getByRole("link", { name: "Pay" }).click();
    await expect(title(page)).toHaveText("Order Placed Successfully!");

    await openEditor();
    await expect(page.locator("#orders-body")).toContainText("Card · Paid");
    await expect(options).toHaveCount(5);
    await expect(page.locator(".status-hint")).toContainText("returns the full amount");

    await page.locator("#order-status-select").selectOption("Cancelled");
    await page.getByRole("button", { name: "Save Status" }).click();
    await expect(page.locator("#orders-body")).toContainText("Card · Refunded");
    expect(paytabs.transactions).toHaveLength(2);

    await page.locator("#orders-body .edit-btn").click();
    await expect(options).toHaveText(["Cancelled"]);
});


test("without PayTabs, there is only cash on delivery", async function ({ page }) {

    await page.goto("/pages/register.html");
    await registerAndLogIn(page);
    await addToCart(page);

    await page.route("**/js/server-data.js", async function (route) {
        const response = await route.fetch();
        const body = (await response.text()).replace('"hasCardPayments":true', '"hasCardPayments":false');

        await route.fulfill({ response, body });
    });

    await page.goto("/pages/checkout.html");
    await expect(page.locator("input[name=payment]")).toHaveCount(1);
    await expect(page.locator("#test-payment")).toBeHidden();
    await expect(page.locator("input[name=payment][value=cod]")).toBeChecked();
});
