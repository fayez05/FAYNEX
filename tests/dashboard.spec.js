import { test, expect } from "./website.js";
import { createCustomerWithOrder, getStock, leaveDashboard, logInAsCustomer, openDashboard } from "./customer.js";

/* ==================== Products ==================== */

test("the admin adds, edits, and deletes a product", async function ({ page }) {

    /* Add */

    await openDashboard(page, "add-product.html");
    await page.locator("#product-name").fill("Test Phone");
    await page.locator("#product-category").selectOption("smartphones");
    await page.locator("#product-price").fill("200");
    await page.locator("#product-discount").fill("10");
    await expect(page.locator("#product-price-note")).toContainText("208.80 JOD");
    await page.locator("#product-stock").fill("5");
    await page.locator("#product-description").fill("A phone for the test.");
    await page.getByLabel("Black").check();
    await page.locator("#product-image").setInputFiles("images/FAYNEX-logo.png");
    await expect(page.locator("#product-image-preview")).toBeVisible();
    await page.locator("#product-form .save-btn").click();

    await expect(page).toHaveURL(/products\.html/);

    await page.goto("/pages/product-details.html?id=test-phone");
    await expect(page.locator(".product-right .price")).toHaveText("208.80 JOD");


    /* Edit */

    await page.goto("/dashboard/products.html");
    await page.locator("#products-search").fill("Test Phone");
    await page.getByLabel("Edit Test Phone").click();
    await expect(page.locator("#product-name")).toHaveValue("Test Phone");
    await page.locator("#product-status").selectOption("Hidden");
    await expect(page.locator("#product-image-preview")).toHaveJSProperty("complete", true);
    expect(await page.locator("#product-image-preview").evaluate(image => image.naturalWidth)).toBeGreaterThan(0);
    await page.locator("#product-form .save-btn").click();
    await expect(page).toHaveURL(/products\.html/);

    await leaveDashboard(page);
    await page.goto("/pages/shop.html");
    await expect(page.locator(".product-card").first()).toBeVisible();
    await expect(page.getByText("Test Phone")).toHaveCount(0);


    /* Delete */

    await openDashboard(page, "products.html");
    await page.locator("#products-search").fill("Test Phone");
    await page.getByLabel("Delete Test Phone").click();
    await page.locator("#admin-modal").getByRole("button", { name: /delete/i }).click();
    await expect(page.getByLabel("Edit Test Phone")).toHaveCount(0);
});


/* ==================== Orders ==================== */

test("the admin changes an order and the customer sees it", async function ({ page }) {

    await createCustomerWithOrder(page);

    await openDashboard(page, "orders.html");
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
    await expect.poll(() => getStock(page, "apple-watch-ultra")).toBe(20);

    await changeStatus("Shipped");
    await expect.poll(() => getStock(page, "apple-watch-ultra")).toBe(19);
    await expect(page.locator("#count-shipped")).toHaveText(/^1 /);

    await logInAsCustomer(page);
    await page.goto("/pages/profile.html#orders");
    await expect(page.locator(".order-item .status")).toHaveText("Shipped");
});


/* ==================== Customers ==================== */

test("the admin sees the customer details", async function ({ page }) {

    await createCustomerWithOrder(page);

    await openDashboard(page, "customers.html");
    await page.getByLabel("View Ahmad Test").click();
    await expect(page.locator("#admin-modal")).toContainText("test@example.com");
});


/* ==================== Prices ==================== */

test("a new price also moves the prices of the storage sizes", async function ({ page }) {

    await openDashboard(page, "add-product.html?id=samsung-galaxy-s26");
    await page.locator("#product-price").fill("599");
    await page.locator("#product-form .save-btn").click();
    await expect(page).toHaveURL(/products\.html/);

    await page.goto("/pages/product-details.html?id=samsung-galaxy-s26");
    await expect(page.locator(".product-right .price")).toHaveText("694.84 JOD");
    await page.getByRole("button", { name: "512GB" }).click();
    await expect(page.locator(".product-right .price")).toHaveText("799.24 JOD");
});


/* ==================== Messages, Newsletter, Settings ==================== */

test("the admin reads the messages and sees the subscribers", async function ({ page }) {

    await page.goto("/pages/contact.html");
    await page.locator("#contact-name").fill("Sara Test");
    await page.locator("#contact-email").fill("sara@example.com");
    await page.locator("#contact-subject").fill("Delivery");
    await page.locator("#contact-message").fill("When will it arrive?");
    await page.locator("#contact-form [type=submit]").click();
    await expect(page.getByText("We received your message")).toBeVisible();

    await page.goto("/index.html");

    for (const answer of ["Thank you for subscribing", "This email is already subscribed"]) {
        await page.locator("#newsletter-email").fill("sara@example.com");
        await page.locator("#newsletter-subscribe").click();
        await expect(page.getByText(answer)).toBeVisible();
    }

    await openDashboard(page, "dashboard.html");
    await expect(page.locator("#messages-count")).toHaveText("1");
    await page.locator("#messages-btn").click();
    await expect(page.locator("#admin-modal")).toContainText("When will it arrive?");
    await expect(page.locator("#messages-count")).toBeHidden();

    await page.goto("/dashboard/customers.html");
    await expect(page.locator("#subscribers-body")).toContainText("sara@example.com");
});

test("the store shows the new settings", async function ({ page }) {

    await openDashboard(page, "settings.html");
    await page.locator("#settings-phone").fill("0790000000");
    await page.locator("#settings-form [type=submit]").click();
    await expect(page.getByText("Your store settings have been saved.")).toBeVisible();

    await leaveDashboard(page);
    await page.goto("/index.html");
    await expect(page.locator(".footer")).toContainText("Phone: 0790000000");
});


/* ==================== Low Stock ==================== */

test("a product with low stock shows an alert until it is restocked", async function ({ page }) {

    async function setStock(stock) {
        await openDashboard(page, "add-product.html?id=apple-watch-ultra");
        await page.locator("#product-stock").fill(String(stock));
        await page.locator("#product-cost").fill("500");
        await page.locator("#product-form .save-btn").click();
        await expect(page).toHaveURL(/products\.html/);
    }

    const row = page.locator("#products-body tr").filter({ hasText: "Apple Watch Ultra" });

    await setStock(3);
    await expect(row.locator(".status")).toHaveText("Low Stock");

    await page.goto("/dashboard/dashboard.html");
    await expect(page.locator("#messages-count")).toHaveText("1");
    await page.locator("#messages-btn").click();
    await expect(page.locator("#low-stock-list li")).toHaveText(/Apple Watch Ultra\s+3 left/);

    // Reading it is not enough: the stock is still low
    await expect(page.locator("#messages-count")).toHaveText("1");


    /* The Customer */

    await leaveDashboard(page);
    await page.goto("/pages/shop.html");
    await expect(page.locator(".low-stock-badge")).toHaveText(["Only 3 left"]);

    await page.goto("/pages/product-details.html?id=apple-watch-ultra");
    await expect(page.locator("#low-stock")).toHaveText("Only 3 left");


    /* Restock */

    await setStock(4);
    await expect(row.locator(".status")).toHaveText("Active");
    await page.goto("/dashboard/dashboard.html");
    await expect(page.locator("#messages-count")).toBeHidden();
});


/* ==================== Categories ==================== */

test("the admin adds and deletes a category", async function ({ page }) {

    await openDashboard(page, "categories.html");

    async function addCategory(name) {
        await page.getByRole("button", { name: "Add Category" }).click();
        await page.locator("#category-name").fill(name);
        await page.locator("#category-description").fill("Take better pictures.");
        await page.locator("#category-icon").selectOption("fa-camera");
        await page.locator("#category-image").setInputFiles("images/FAYNEX-logo.png");
        await page.getByRole("button", { name: "Save Category" }).click();
    }

    await addCategory("Cameras");
    await expect(page.locator("#categories-body")).toContainText("Cameras");

    await addCategory("cameras");
    await expect(page.getByText("There is already a category with this name.")).toBeVisible();
    await page.getByRole("button", { name: "Cancel" }).click();


    /* The Dashboard and the Store Use It */

    await page.goto("/dashboard/products.html");
    await expect(page.locator(".category-card")).toHaveCount(7);
    await page.goto("/dashboard/add-product.html");
    await page.locator("#product-category").selectOption("Cameras");

    await leaveDashboard(page);
    await page.goto("/pages/categories-customers.html");
    await expect(page.locator(".customer-category-card").last()).toContainText("Take better pictures.");
    await page.goto("/index.html");
    await page.locator(".category-card").filter({ hasText: "Cameras" }).click();
    await expect(page.locator("#category-filter option:checked")).toHaveText("Cameras");
    await expect(page.locator("#no-products")).toBeVisible();


    /* Delete */

    await openDashboard(page, "categories.html");
    await page.getByLabel("Delete Laptops").click();
    await expect(page.locator("#admin-modal")).toContainText("still has 1 product");
    await page.getByRole("button", { name: "Close" }).last().click();

    await page.getByLabel("Delete Cameras").click();
    await page.locator("#admin-modal").getByRole("button", { name: "Delete" }).click();
    await expect(page.getByText("Cameras was deleted.")).toBeVisible();
    await expect(page.getByLabel("Delete Cameras")).toHaveCount(0);

    await page.reload();
    await expect(page.locator("#categories-body tr")).toHaveCount(6);
});


/* ==================== Admin Profile ==================== */

test("the admin changes the name and picture, and the dashboard shows them", async function ({ page }) {

    await openDashboard(page, "dashboard.html");
    await expect(page.locator(".admin-profile [data-admin-name]")).toHaveText("Store Admin");

    // The card has the same height as the bell next to it
    const [bell, card] = await Promise.all([".notification-btn", ".admin-profile"]
        .map(selector => page.locator(selector).boundingBox()));
    expect(card.height).toBe(bell.height);
    expect(card.y).toBe(bell.y);

    // The text stays inside the card
    const text = await page.locator(".admin-profile small").boundingBox();
    expect(text.y + text.height).toBeLessThan(card.y + card.height);

    await page.locator(".admin-profile").click();
    await expect(page).toHaveURL(/dashboard\/profile\.html/);

    await page.locator("#edit-first-name").fill("<b>Fayiz</b>");
    await page.locator("#edit-last-name").fill("Test");
    await page.locator("#edit-phone").fill("0791234567");
    await page.locator("#profile-edit-form button[type=submit]").click();

    await page.locator("#picture-input").setInputFiles("images/FAYNEX-logo.png");
    await expect(page.getByText("Your new picture has been saved.")).toBeVisible();

    await page.goto("/dashboard/dashboard.html");
    await expect(page.locator(".admin-profile [data-admin-name]")).toHaveText("<b>Fayiz</b> Test");

    const image = page.locator(".admin-profile img");
    expect(await image.evaluate(element => element.decode().then(() => element.naturalWidth))).toBeGreaterThan(0);

    await page.locator(".admin-profile").click();
    await page.locator("#remove-picture-btn").click();
    await expect(page.locator("#remove-picture-btn")).toBeHidden();

    await page.goto("/dashboard/dashboard.html");
    await expect(page.locator(".admin-profile img")).toHaveCount(0);
});
