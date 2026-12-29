import { test, expect } from "./website.js";
import {
    addToCart, createCustomerWithOrder, fillAddress, leaveDashboard, logInAsCustomer, openDashboard
} from "./customer.js";

// Every test goes through the store and the dashboard
test.describe.configure({ timeout: 60000 });

const balance = page => page.locator("#my-points-balance");
const history = page => page.locator("#points-history li");

async function changeStatus(page, status) {
    await openDashboard(page, "orders.html");
    await page.locator("#orders-body .edit-btn").first().click();
    await page.locator("#order-status-select").selectOption(status);
    await page.getByRole("button", { name: "Save Status" }).click();
    await expect(page.locator("#admin-modal")).toHaveCount(0);
}

async function openPoints(page) {
    await leaveDashboard(page);
    await logInAsCustomer(page);
    await page.goto("/pages/profile.html#points");
}

// The watch is 752.84 JOD, so its order brings 752 points
async function createCustomerWithPoints(page) {
    await createCustomerWithOrder(page);
    await changeStatus(page, "Delivered");
    await openPoints(page);
}

async function openCheckout(page) {
    await addToCart(page);
    await expect(page.locator("#cart-points")).toHaveText("You will get 752 points when your order is delivered.");
    await page.locator("#checkout-btn").click();
}


test("a customer collects points when the order is delivered", async function ({ page }) {

    await createCustomerWithOrder(page);

    await page.goto("/pages/profile.html#points");
    await expect(balance(page)).toHaveText("0 points");
    await expect(history(page)).toHaveText("Your points will appear here after your first order is delivered.");

    await page.goto("/pages/profile.html#orders");
    await page.getByRole("button", { name: "View Details" }).click();
    await expect(page.locator(".order-points")).toContainText("Points when delivered");

    await changeStatus(page, "Delivered");
    await openPoints(page);
    await expect(balance(page)).toHaveText("752 points");
    await expect(page.locator("#my-points-value")).toHaveText("Worth 7.52 JOD");
    await expect(history(page)).toContainText("From an order");
    await expect(history(page)).toContainText("+752");

    // The admin corrects a mistake
    await changeStatus(page, "Shipped");
    await openPoints(page);
    await expect(balance(page)).toHaveText("0 points");
    await expect(history(page)).toHaveCount(2);
});


test("a customer uses points, and gets them back after cancelling", async function ({ page }) {

    await createCustomerWithPoints(page);
    await openCheckout(page);

    const total = page.locator("#checkout-total");

    await expect(page.locator("#points-balance")).toHaveText("You have 752 points. You can use up to 700 in this order.");
    await expect(page.locator("#checkout-points-row")).toBeHidden();

    await page.locator("#use-all-points").click();
    await expect(page.locator("#points-input")).toHaveValue("700");
    await expect(page.locator("#checkout-points-discount")).toHaveText("-7.00 JOD");
    await expect(total).toHaveText("745.84 JOD");

    // Only hundreds, and Enter does not place the order
    await page.locator("#points-input").fill("250");
    await page.locator("#points-input").press("Enter");
    await expect(page.locator("#points-input")).toHaveValue("200");
    await expect(total).toHaveText("750.84 JOD");
    await expect(page).toHaveURL(/checkout\.html/);

    await fillAddress(page);
    await page.locator("input[name=payment][value=cod]").check();
    await page.locator(".place-order").click();
    await expect(page.locator("#order-number")).toHaveText("#FYN-2");

    await page.goto("/pages/profile.html#points");
    await expect(balance(page)).toHaveText("552 points");
    await expect(history(page).first()).toContainText("Used in an order");

    await page.goto("/pages/profile.html#orders");
    await page.getByRole("button", { name: "View Details" }).first().click();

    const details = page.locator("#order-modal-body");

    await expect(details).toContainText("Points (200)");
    await expect(details).toContainText("-2.00 JOD");
    await expect(details).toContainText("750.84 JOD");
    await page.keyboard.press("Escape");

    await page.getByRole("button", { name: "Cancel Order" }).click();
    await page.getByRole("button", { name: "Yes, Cancel" }).click();
    await page.locator("#tab-points").click();
    await expect(balance(page)).toHaveText("752 points");
    await expect(history(page).first()).toContainText("Returned, the order was cancelled");
});


test("a coupon and points work together", async function ({ page }) {

    await createCustomerWithPoints(page);
    await addToCart(page);
    await page.locator("#coupon-code").fill("FAYNEX10");
    await page.locator("#apply-coupon").click();

    // 677.56 after the coupon
    await expect(page.locator("#cart-points")).toContainText("677 points");
    await page.locator("#checkout-btn").click();
    await page.locator("#use-all-points").click();
    await expect(page.locator("#checkout-total")).toHaveText("670.56 JOD");
    await expect(page.locator("#checkout-coming-points")).toContainText("670 points");
});


test("the admin changes the points of a customer with a reason", async function ({ page }) {

    await createCustomerWithOrder(page);
    await openDashboard(page, "customers.html");
    await page.locator("#customers-body .view-btn").click();
    await expect(page.locator("#customer-points")).toHaveText("0");

    const save = async function (amount, reason) {
        await page.locator("#change-points-form [name=amount]").fill(amount);
        await page.locator("#change-points-form [name=reason]").fill(reason);
        await page.locator("#change-points-form button").click();
    };

    await save("0", "Gift");
    await expect(page.getByText("Points Not Changed")).toBeVisible();

    await save("300", "<b>Gift</b>");
    await expect(page.locator("#customer-points")).toHaveText("300");
    await save("-400", "Mistake");
    await expect(page.locator("#customer-points")).toHaveText("-100");

    await openPoints(page);
    await expect(balance(page)).toHaveText("-100 points");
    await expect(page.locator("#my-points-value")).toHaveText("The points of your next orders will fill it.");
    await expect(history(page).first()).toContainText("Mistake");
    await expect(history(page).last()).toContainText("<b>Gift</b>");

    // Nothing to use below zero
    await openCheckout(page);
    await expect(page.locator("#checkout-total")).toHaveText("752.84 JOD");
    await expect(page.locator("#points-box")).toBeHidden();
});


test("the admin changes the rules, and can turn the points off", async function ({ page }) {

    await createCustomerWithPoints(page);
    await openDashboard(page, "settings.html");
    await expect(page.locator("#points-hint")).toContainText("1%");

    await page.locator("#points-for-dinar").fill("50");
    await expect(page.locator("#points-hint")).toContainText("2%");
    await page.locator("#points-form .save-btn").click();
    await expect(page.getByText("The points settings have been saved.")).toBeVisible();

    await openPoints(page);
    await expect(page.locator("#my-points-value")).toHaveText("Worth 15.04 JOD");

    await openDashboard(page, "settings.html");
    await expect(page.locator("#points-for-dinar")).toHaveValue("50");
    await page.locator("#points-active").uncheck();
    await page.locator("#points-form .save-btn").click();
    await expect(page.getByText("The points settings have been saved.")).toBeVisible();

    await openPoints(page);
    await expect(page.locator("#panel-profile")).toBeVisible();
    await expect(page.locator("#tab-points")).toHaveCount(0);

    await addToCart(page);
    await expect(page.locator("#cart-total")).toHaveText("752.84 JOD");
    await expect(page.locator("#cart-points")).toBeHidden();
    await page.locator("#checkout-btn").click();
    await expect(page.locator("#checkout-total")).toHaveText("752.84 JOD");
    await expect(page.locator("#points-box")).toBeHidden();
});
