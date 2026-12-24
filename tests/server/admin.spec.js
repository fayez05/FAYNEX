import { test, expect } from "./database.js";
import { createCustomerWithOrder, customer, openDashboard } from "../customer.js";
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

    // The Logout link really ends the session
    await page.locator(".sidebar .logout a").click();
    await expect(page).toHaveURL(/login\.html/);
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
