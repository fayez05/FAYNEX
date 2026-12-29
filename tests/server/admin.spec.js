import { readdirSync } from "node:fs";
import { test, expect } from "./database.js";
import { addToCart, createCustomerWithOrder, customer, logOut, openDashboard } from "../customer.js";
import { createFirstAdmin } from "../../server/src/users.js";

/* ==================== Login ==================== */

test("only the admin can open the dashboard", async function ({ page }) {

    await page.goto("/dashboard/orders.html");
    await expect(page).toHaveURL(/login\.html/);

    await createFirstAdmin("admin@example.com", customer.password);
    await page.locator("#login-email").fill("admin@example.com");
    await page.locator("#login-password").fill(customer.password);
    await page.locator("#login-form button[type=submit]").click();
    await expect(page).toHaveURL(/dashboard\/dashboard\.html/);
    await expect(page.locator(".dashboard-header")).toContainText("Welcome back, Store Admin");

    // The Logout link really ends the session
    await logOut(page);
    await page.goto("/dashboard/orders.html");
    await expect(page).toHaveURL(/login\.html/);
});


test("an admin cannot shop", async function ({ page }) {

    // The guest cart must not break the login of the admin
    await addToCart(page);
    await openDashboard(page, "dashboard.html");

    for (const path of ["/", "/index.html", "/pages/shop.html", "/pages/cart.html", "/pages/login.html"]) {
        await page.goto(path);
        await expect(page).toHaveURL(/dashboard\/dashboard\.html/);
    }

    // The dashboard links to the product page, only to look at it
    await page.goto("/pages/product-details.html?id=apple-watch-ultra");
    await expect(page.locator(".product-right h1")).toHaveText("Apple Watch Ultra");
    await expect(page.locator(".product-actions")).toBeHidden();
    await expect(page.locator(".quantity-box")).toBeHidden();
    await expect(page.locator("#review-form")).toBeHidden();

    await page.locator(".navbar .logo a").click();
    await expect(page).toHaveURL(/dashboard\/dashboard\.html/);
});


/* ==================== Pages ==================== */

test("every dashboard page shows the data of the database", async function ({ page, database }) {

    await createCustomerWithOrder(page);
    await openDashboard(page, "dashboard.html");
    await expect(page.locator(".admin-dashboard")).toContainText("752.84 JOD");
    await expect(page.locator(".admin-dashboard")).toContainText("Apple Watch Ultra");

    await page.goto("/dashboard/reports.html");
    await expect(page.locator("body")).toContainText("752.84 JOD");

    await page.goto("/dashboard/categories.html");
    await expect(page.locator("body")).toContainText("Smart Watches");

    // Undoing a cancelled order fails if the products were sold
    await database.order.updateMany({ data: { status: "Cancelled" } });
    await database.product.updateMany({ data: { stock: 0 } });
    await page.goto("/dashboard/orders.html");
    await page.locator("#orders-body .edit-btn").click();
    await page.locator("#order-status-select").selectOption("Pending");
    await page.getByRole("button", { name: "Save Status" }).click();
    await page.getByRole("button", { name: "Open Again" }).click();
    await expect(page.getByText("Apple Watch Ultra is out of stock.")).toBeVisible();
});


test("the admin does not ship by mistake what the customer cancelled", async function ({ page, database }) {

    await createCustomerWithOrder(page);
    await openDashboard(page, "orders.html");

    // The page of the admin does not know about it
    await database.order.updateMany({ data: { status: "Cancelled" } });

    await page.locator("#orders-body .edit-btn").click();
    await page.locator("#order-status-select").selectOption("Shipped");
    await page.getByRole("button", { name: "Save Status" }).click();
    await page.locator("dialog").getByRole("button", { name: "Cancel" }).click();

    await expect(page.locator("#orders-body .status")).toHaveText("Cancelled");
    expect((await database.order.findFirstOrThrow()).status).toBe("Cancelled");
});


/* ==================== Every Page ==================== */

test("every page opens with real data", async function ({ page, database }) {

    // About 30 pages in one test
    test.slow();

    await createCustomerWithOrder(page);
    await database.contactMessage.create({
        data: { name: "Sara", email: "sara@example.com", subject: "Hello", message: "A question" }
    });
    await database.subscriber.create({ data: { email: "sara@example.com" } });

    const customerPages = readdirSync("pages").map(file => `/pages/${file}`);
    const dashboardPages = readdirSync("dashboard").map(file => `/dashboard/${file}`);

    // The shared setup fails the test if a page has an error
    for (const path of ["/", ...customerPages]) {
        await page.goto(path);
        await expect(page).toHaveTitle(/FAYNEX/);
    }

    await openDashboard(page, "dashboard.html");

    for (const path of dashboardPages) {
        await page.goto(path);
        await expect(page).toHaveURL(new RegExp(path.replace(".", "\\.")));
        await expect(page.locator(".sidebar")).toBeVisible();
    }
});


/* ==================== Admin Profile ==================== */

test("the admin changes the email and password", async function ({ page }) {

    const newLogin = { email: "owner@example.com", password: "New-admin-password-1" };

    await openDashboard(page, "profile.html");
    await expect(page.locator("#demo-note")).toBeHidden();
    await expect(page.locator("#current-email")).toHaveText("admin@example.com");

    await page.locator("#new-email").fill(newLogin.email);
    await page.locator("#confirm-email").fill(newLogin.email);
    await page.locator("#email-password").fill(customer.password);
    await page.locator("#email-form button[type=submit]").click();
    await expect(page.locator("#current-email")).toHaveText(newLogin.email);

    await page.locator("#current-password").fill(customer.password);
    await page.locator("#new-password").fill(newLogin.password);
    await page.locator("#confirm-new-password").fill(newLogin.password);
    await page.locator("#password-form button[type=submit]").click();
    await expect(page.getByText("Your password has been changed.")).toBeVisible();

    await logOut(page);
    await page.locator("#login-email").fill(newLogin.email);
    await page.locator("#login-password").fill(newLogin.password);
    await page.locator("#login-form button[type=submit]").click();
    await expect(page).toHaveURL(/dashboard\/dashboard\.html/);
});
