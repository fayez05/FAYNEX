import { test, expect } from "./website.js";
import { createCustomerWithOrder, getStock } from "./customer.js";

/* ==================== Products ==================== */

test("the admin adds, edits, and deletes a product", async function ({ page }) {

    /* Add */

    await page.goto("/dashboard/add-product.html");
    await page.locator("#product-name").fill("Test Phone");
    await page.locator("#product-category").selectOption("smartphones");
    await page.locator("#product-price").fill("200");
    await page.locator("#product-discount").fill("10");
    await page.locator("#product-stock").fill("5");
    await page.locator("#product-description").fill("A phone for the test.");
    await page.getByLabel("Black").check();
    await page.locator("#product-image").setInputFiles("images/FAYNEX-logo.png");
    await expect(page.locator("#product-image-preview")).toBeVisible();
    await page.locator("#product-form .save-btn").click();

    await expect(page).toHaveURL(/products\.html/);

    await page.goto("/pages/product-details.html?id=test-phone");
    await expect(page.locator(".product-right .price")).toHaveText("180 JOD");


    /* Edit */

    await page.goto("/dashboard/products.html");
    await page.locator("#products-search").fill("Test Phone");
    await page.getByLabel("Edit Test Phone").click();
    await expect(page.locator("#product-name")).toHaveValue("Test Phone");
    await page.locator("#product-status").selectOption("Hidden");
    await page.locator("#product-form .save-btn").click();
    await expect(page).toHaveURL(/products\.html/);

    await page.goto("/pages/shop.html");
    await expect(page.locator(".product-card").first()).toBeVisible();
    await expect(page.getByText("Test Phone")).toHaveCount(0);


    /* Delete */

    await page.goto("/dashboard/products.html");
    await page.locator("#products-search").fill("Test Phone");
    await page.getByLabel("Delete Test Phone").click();
    await page.locator("#admin-modal").getByRole("button", { name: /delete/i }).click();
    await expect(page.getByLabel("Edit Test Phone")).toHaveCount(0);
});


/* ==================== Orders ==================== */

test("the admin changes an order and the customer sees it", async function ({ page }) {

    await createCustomerWithOrder(page);

    await page.goto("/dashboard/orders.html");
    await page.locator("#orders-body .view-btn").click();
    await expect(page.locator("#admin-modal")).toContainText("752.84 JOD");
    await page.getByRole("button", { name: "Close" }).last().click();

    async function changeStatus(status) {
        await page.locator("#orders-body .edit-btn").click();
        await page.locator("#order-status-select").selectOption(status);
        await page.getByRole("button", { name: "Save Status" }).click();
    }

    // Cancelling returns the stock, and undoing it takes the stock again
    await changeStatus("Cancelled");
    expect(await getStock(page, "apple-watch-ultra")).toBe(20);

    await changeStatus("Shipped");
    expect(await getStock(page, "apple-watch-ultra")).toBe(19);
    await expect(page.locator("#count-shipped")).toHaveText(/^1 /);

    await page.goto("/pages/profile.html#orders");
    await expect(page.locator(".order-item .status")).toHaveText("Shipped");
});


/* ==================== Customers ==================== */

test("the admin sees the customer details", async function ({ page }) {

    await createCustomerWithOrder(page);

    await page.goto("/dashboard/customers.html");
    await page.getByLabel("View Ahmad Test").click();
    await expect(page.locator("#admin-modal")).toContainText("test@example.com");
});
