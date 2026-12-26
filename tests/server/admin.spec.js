import { readdirSync } from "node:fs";
import { test, expect } from "./database.js";
import { createCustomerWithOrder, customer, logOut, openDashboard } from "../customer.js";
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
    await expect(page.getByText("Apple Watch Ultra is out of stock.")).toBeVisible();
});


/* ==================== Every Page ==================== */

test("every page opens with real data", async function ({ page, database }) {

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
