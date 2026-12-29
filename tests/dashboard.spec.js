import { test, expect } from "./website.js";
import {
    addToCart, changeOrderStatus, createCustomerWithOrder, fillAddress, getStock, leaveDashboard,
    logInAsCustomer, openDashboard, placeOrder, registerAndLogIn
} from "./customer.js";

// The form does not save a product in one language only
async function fillArabic(page) {
    await page.locator("#product-name-ar").fill("منتج تجريبي");
    await page.locator("#product-description-ar").fill("منتج للتجربة.");
}


/* ==================== Products ==================== */

test("the admin adds, edits, and deletes a product", async function ({ page }) {

    /* Add */

    await openDashboard(page, "add-product.html");
    await page.locator("#product-name").fill("Test Phone");
    await page.locator("#product-category").selectOption("smartphones");
    await page.locator("#product-price").fill("200");
    await page.locator("#product-discount").fill("10");
    await expect(page.locator("#product-price-note")).toContainText("208.80 JOD");
    await page.locator("#product-cost").fill("150");
    await expect(page.locator("#product-profit-note")).toHaveText("Your profit for each piece: 30.00 JOD");
    await page.locator("#product-stock").fill("5");
    await page.locator("#product-description").fill("A phone for the test.");
    await fillArabic(page);
    await page.locator("#product-image").setInputFiles("images/FAYNEX-logo.png");
    await expect(page.locator("#product-image-preview")).toBeVisible();

    // A model needs its group and both names
    await page.locator("#product-model-group").fill("Test Phone");
    await page.locator("#product-model").fill("Pro");
    await page.locator("#product-form .save-btn").click();
    await expect(page.getByText("Write the model group and the model name")).toBeVisible();
    await page.locator("#product-model-ar").fill("برو");
    await page.locator("#product-form .save-btn").click();

    await expect(page).toHaveURL(/products\.html/);

    await page.goto("/pages/product-details.html?id=test-phone");
    // It is the only one of its group
    await expect(page.locator("#model-option")).toBeHidden();
    await expect(page.locator(".product-right .price")).toHaveText("208.80 JOD");


    /* Edit */

    await page.goto("/dashboard/products.html");
    await page.locator("#products-search").fill("Test Phone");
    await page.getByLabel("Edit Test Phone").click();
    await expect(page.locator("#product-name")).toHaveValue("Test Phone");
    await expect(page.locator("#product-model")).toHaveValue("Pro");
    await expect(page.locator("#product-model-ar")).toHaveValue("برو");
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
    await page.getByRole("button", { name: "Open Again" }).click();
    await expect.poll(() => getStock(page, "apple-watch-ultra")).toBe(19);
    await expect(page.locator("#count-shipped")).toHaveText(/^1 /);

    await logInAsCustomer(page);
    await page.goto("/pages/profile.html#orders");
    await expect(page.locator(".order-item .status")).toHaveText("Shipped");
});


test("the orders page counts every status, and shows a new order alone", async function ({ page }) {

    await createCustomerWithOrder(page);
    await openDashboard(page, "orders.html");

    // Shows the saved orders again after the page was hidden
    await expect(page.locator("#count-pending")).toHaveText("1 Order");
    await changeOrderStatus(page, "Processing");
    await expect(page.locator("#count-processing")).toHaveText("1 Order");

    await page.locator(".category-card[data-filter=Shipped]").click();
    await expect(page.getByText("No orders found.")).toBeVisible();
    await page.locator(".category-card[data-filter=Processing]").click();
    await expect(page.locator("#orders-body .status")).toHaveText("Processing");
    await page.locator("#orders-search").fill("nobody");
    await expect(page.getByText("No orders found.")).toBeVisible();
});


/* ==================== Offers and Forms ==================== */

test("an offer under the cost price starts only after a question", async function ({ page }) {

    await openDashboard(page, "add-product.html?id=apple-watch-ultra");
    await page.locator("#product-cost").fill("600");
    await page.locator("#product-form .save-btn").click();
    await expect(page).toHaveURL(/products\.html/);

    await page.goto("/dashboard/offers.html");
    await page.getByLabel("Choose Apple Watch Ultra").check();
    await page.locator("#offer-discount").fill("20");
    await page.locator("#offer-form [type=submit]").click();
    await expect(page.getByText("the store loses money on: Apple Watch Ultra.")).toBeVisible();
    await page.locator("dialog").getByRole("button", { name: "Cancel" }).click();
    await expect(page.getByLabel("End the offer on Apple Watch Ultra")).toHaveCount(0);

    // 5% is still more than the cost
    await page.locator("#offer-discount").fill("5");
    await page.locator("#offer-form [type=submit]").click();
    await expect(page.getByLabel("End the offer on Apple Watch Ultra")).toBeVisible();
});

test("leaving a changed product form asks first", async function ({ page }) {

    const questions = [];

    page.on("dialog", function (dialog) {
        questions.push(dialog.type());
        return dialog.accept();
    });

    await openDashboard(page, "add-product.html");
    await page.goto("/dashboard/products.html");
    expect(questions).toEqual([]);

    await page.goto("/dashboard/add-product.html");
    await page.locator("#product-name").fill("Half a product");
    await page.locator("#product-cancel-btn").click();
    await expect(page).toHaveURL(/products\.html/);
    expect(questions).toEqual(["beforeunload"]);
});


/* ==================== Customers ==================== */

test("a cancelled order opens again only after a question", async function ({ page }) {

    await createCustomerWithOrder(page);
    await changeOrderStatus(page, "Cancelled");

    const status = page.locator("#orders-body .status").first();

    async function ship(answer) {
        await page.locator("#orders-body .edit-btn").first().click();
        await page.locator("#order-status-select").selectOption("Shipped");
        await page.getByRole("button", { name: "Save Status" }).click();
        await expect(page.getByText("Order FYN-1 was cancelled, maybe by the customer.")).toBeVisible();
        await page.locator("dialog").getByRole("button", { name: answer }).click();
    }

    // The new list is loaded
    await expect(status).toHaveText("Cancelled");

    await ship("Cancel");
    await expect(status).toHaveText("Cancelled");
    await page.locator("#admin-modal").getByRole("button", { name: "Cancel" }).click();

    await ship("Open Again");
    await expect(status).toHaveText("Shipped");
});


test("a card order is a sale only after the payment", async function ({ page }) {

    await openDashboard(page, "reports.html");

    const order = { status: "Pending", total: 100, tax: 10, products: [], orderDate: new Date().toISOString() };

    expect(await page.evaluate(order => [
        { ...order },
        { ...order, payBefore: "2030-01-01", paymentStatus: "Unpaid" },
        { ...order, payBefore: "2030-01-01", paymentStatus: "Paid" },
        { ...order, status: "Cancelled" }
    ].map(item => [window.getOrdersRevenue([item]), window.getSalesReport([item], "day").sales]), order))
        .toEqual([[100, 100], [0, 0], [100, 100], [0, 0]]);
});


test("the admin sees the customer details", async function ({ page }) {

    await createCustomerWithOrder(page);

    await openDashboard(page, "customers.html");
    await page.getByLabel("View Ahmad Test").click();
    await expect(page.locator("#admin-modal")).toContainText("test@example.com");
});


/* ==================== Prices ==================== */

test("the admin adds options with their own price and stock", async function ({ page }) {

    await openDashboard(page, "add-product.html");
    await page.locator("#product-name").fill("Test Laptop");
    await page.locator("#product-category").selectOption("laptops");
    await page.locator("#product-description").fill("A laptop for the test.");
    await fillArabic(page);
    await page.locator("#product-image").setInputFiles("images/FAYNEX-logo.png");


    /* Colors and Options */

    await page.locator("#add-color-btn").click();
    await page.getByLabel("Color name").fill("Black");
    await page.locator("#add-color-btn").click();
    await page.getByLabel("Color name").last().fill("Silver");
    await page.locator('#color-rows input[type="file"]').last().setInputFiles("images/iphone17proMaxSilver.jpg");
    await expect(page.locator(".color-preview").last()).toBeVisible();

    // Laptops start with these two
    await expect(page.getByLabel("Option name").first()).toHaveValue("Memory");
    await page.getByLabel("Option values").first().fill("16GB, 32GB");
    await page.getByLabel("Option values").last().fill("1TB");
    await page.getByLabel("Option values").last().press("Tab");
    await expect(page.locator("#variants-body tr")).toHaveCount(4);
    await expect(page.locator("#product-price")).toBeHidden();

    async function fillVariant(name, price, cost, stock) {
        await page.getByLabel("Price of " + name).fill(price);
        await page.getByLabel("Cost of " + name).fill(cost);
        await page.getByLabel("Stock of " + name).fill(stock);
    }

    await fillVariant("Black / 16GB / 1TB", "500", "400", "2");
    await fillVariant("Black / 32GB / 1TB", "700", "550", "0");
    await fillVariant("Silver / 16GB / 1TB", "520", "400", "6");
    await page.getByRole("button", { name: "Remove Silver / 32GB / 1TB" }).click();
    await expect(page.locator("#variants-body tr").first()).toContainText("580.00 JOD");
    await expect(page.locator("#variants-body tr").first()).toContainText("100.00 JOD");

    await page.locator("#product-form .save-btn").click();
    await expect(page).toHaveURL(/products\.html/);

    // Adding a color does not change the numbers of the others
    await page.goto("/dashboard/add-product.html?id=test-laptop");
    await expect(page.locator("#variants-body tr")).toHaveCount(3);
    await expect(page.getByLabel("Stock of Silver / 16GB / 1TB")).toHaveValue("6");
    await expect(page.getByLabel("Cost of Black / 32GB / 1TB")).toHaveValue("550");

    // The low stock alert names the option
    await page.goto("/dashboard/dashboard.html");
    await page.locator("#messages-btn").click();
    await expect(page.locator("#low-stock-list li")).toHaveText([
        /Test Laptop\s+\(Black \/ 32GB \/ 1TB\)\s+Out of stock/,
        /Test Laptop\s+\(Black \/ 16GB \/ 1TB\)\s+2 left/
    ]);


    /* The Customer */

    await leaveDashboard(page);
    await page.goto("/pages/product-details.html?id=test-laptop");

    const price = page.locator(".product-right .price");

    await expect(price).toHaveText("580.00 JOD");
    await expect(page.locator("#low-stock")).toHaveText("Only 2 left");
    await page.getByRole("button", { name: "32GB" }).click();
    await expect(price).toHaveText("812.00 JOD");
    await expect(page.locator(".add-cart-btn")).toBeDisabled();
    await expect(page.locator(".add-cart-btn")).toHaveText("Out of Stock");

    // Silver has no 32GB, so it goes to 16GB
    const oldImage = await page.locator(".main-image img").getAttribute("src");

    await page.getByRole("button", { name: "Silver" }).click();
    await expect(price).toHaveText("603.20 JOD");
    await expect(page.locator(".main-image img")).not.toHaveAttribute("src", oldImage);
    await expect(page.locator("#low-stock")).toBeHidden();
    await page.locator(".add-cart-btn").click();
    await expect(page).toHaveURL(/cart\.html/);
    await expect(page.locator(".product-choice p"))
        .toHaveText(["Color: Silver", "Memory: 16GB", "Storage: 1TB"]);

    // 6 are left of this option, and one order can have 5
    await page.getByLabel("Product quantity").fill("50");
    await page.getByLabel("Product quantity").press("Tab");
    await expect(page.getByLabel("Product quantity")).toHaveValue("5");
});

test("the specifications change with the category and show on the product page", async function ({ page }) {

    await openDashboard(page, "add-product.html");
    await page.locator("#product-name").fill("Test TV");
    await page.locator("#product-price").fill("300");
    await page.locator("#product-stock").fill("5");
    await page.locator("#product-description").fill("A TV for the test.");
    await fillArabic(page);
    await page.locator("#product-image").setInputFiles("images/FAYNEX-logo.png");

    const names = page.getByLabel("Specification name");
    const values = page.getByLabel("Specification value");

    await expect(names.first()).toHaveValue("Processor");
    await values.last().fill("Written before the category");

    await page.locator("#product-category").selectOption("tvs");
    await expect(names).toHaveCount(5);
    await expect(names.first()).toHaveValue("Battery");
    await expect(names.nth(1)).toHaveValue("Resolution");
    await values.nth(1).fill("4K <b>HDR</b>");

    // A name that is not in the list
    await page.getByRole("button", { name: "Add Specification" }).click();
    await values.last().fill("3 years");
    await page.locator("#product-form .save-btn").click();
    await expect(page.getByText("Please enter the name of every specification.")).toBeVisible();
    await names.last().fill("Warranty");


    /* The New Words Need Arabic Too */

    await page.locator("#product-form .save-btn").click();
    await expect(page.getByText('Please write "Written before the category" in both languages.')).toBeVisible();

    for (const [word, arabic] of [
        ["Written before the category", "مكتوب قبل القسم"], ["4K <b>HDR</b>", "4K <b>عالية</b>"],
        ["Warranty", "الكفالة"], ["3 years", "3 سنوات"]
    ]) {
        await page.getByLabel("In Arabic: " + word).fill(arabic);
    }

    await page.locator("#product-form .save-btn").click();
    await expect(page).toHaveURL(/products\.html/);


    /* The Customer */

    const rows = page.locator("#specifications-body tr");

    await leaveDashboard(page);
    await page.goto("/pages/product-details.html?id=test-tv");
    await expect(rows).toHaveText([
        /Battery\s*Written before the category/, /Resolution\s*4K <b>HDR<\/b>/, /Warranty\s*3 years/
    ]);

    await page.locator(".language-button").first().click();
    await expect(rows).toHaveText([
        /البطارية\s*مكتوب قبل القسم/, /الدقة\s*4K <b>عالية<\/b>/, /الكفالة\s*3 سنوات/
    ]);
    await page.locator(".language-button").first().click();

    await page.goto("/pages/product-details.html?id=macbook-pro-m5");
    await expect(rows.first()).toHaveText(/Processor\s*Apple M5/);
});

test("the form explains what is wrong with the options", async function ({ page }) {

    await openDashboard(page, "add-product.html?id=samsung-galaxy-s26");
    await expect(page.locator("#variants-body tr")).toHaveCount(2);

    async function expectError(message) {
        await page.locator("#product-form .save-btn").click();
        await expect(page.getByText(message)).toBeVisible();
        await expect(page).toHaveURL(/add-product/);
    }

    await page.getByLabel("Option name").fill("");
    await expectError("Please enter the name of every option");
    await page.getByLabel("Option name").fill("Storage");

    for (let count = 0; count < 2; count++) {
        await page.locator("#add-color-btn").click();
        await page.getByLabel("Color name").last().fill("Black");
    }

    await expectError("Every color needs a different name.");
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

    async function addCategory(name, arabicName) {
        await page.getByRole("button", { name: "Add Category" }).click();
        await page.locator("#category-name-en").fill(name);
        await page.locator("#category-name-ar").fill(arabicName);
        await page.locator("#category-description-en").fill("Take better pictures.");
        await page.locator("#category-description-ar").fill("التقط صورًا أفضل.");
        await page.locator("#category-icon").selectOption("fa-camera");
        await page.locator("#category-image").setInputFiles("images/FAYNEX-logo.png");
        await page.getByRole("button", { name: "Save Category" }).click();
    }

    await addCategory("Cameras", "كاميرات");
    await expect(page.locator("#categories-body")).toContainText("Cameras");

    await addCategory("cameras", "طابعات");
    await expect(page.getByText("There is already a category with this name.")).toBeVisible();
    await page.getByRole("button", { name: "Cancel" }).click();


    /* Edit, With the Old Picture */

    await page.getByLabel("Edit Cameras").click();
    await expect(page.locator("#category-name-ar")).toHaveValue("كاميرات");
    await page.locator("#category-name-ar").fill("الكاميرات");
    await page.getByRole("button", { name: "Save Category" }).click();
    await expect(page.getByText("Cameras was updated.")).toBeVisible();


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
    await expect(page.locator("#admin-modal")).toContainText("still has 9 products");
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


/* ==================== Offers and Coupons ==================== */

test("the admin starts and ends an offer", async function ({ page }) {

    await page.goto("/index.html");
    await expect(page.locator("#special-offers")).toBeHidden();

    await openDashboard(page, "offers.html");

    const row = page.locator("#offers-body tr").filter({ hasText: "iPhone 17 Pro Max" });

    await page.locator("#offer-discount").fill("10");
    await page.locator("#offer-form button[type=submit]").click();
    await expect(page.getByText("Please choose at least one product.")).toBeVisible();

    await row.getByRole("checkbox").check();
    await page.locator("#offers-search").fill("sony wh");
    await page.locator("#offer-select-all").check();
    await page.locator("#offer-form").getByRole("button", { name: "Start Offer on 2 Products" }).click();
    await expect(page.getByText("2 products have a 10% discount now.")).toBeVisible();
    await page.locator("#offers-search").fill("");
    await expect(page.locator(".end-offer-btn")).toHaveCount(2);


    /* The Customer: 1,099 - 10% = 989.10, and with tax 1,147.36 */

    await leaveDashboard(page);
    await page.goto("/index.html");
    await expect(page.locator("#special-offers h3")).toHaveText("Up To 10% OFF On Latest Electronics");

    await page.goto("/pages/shop.html");

    const card = page.locator(".product-card").filter({ hasText: "iPhone 17 Pro Max" });

    await expect(card.locator(".offer-badge")).toHaveText("-10%");
    await expect(card.locator(".old-price")).toHaveText("1,274.84 JOD");
    await expect(card.locator(".price")).toHaveText("1,147.36 JOD");
    await expect(page.locator(".offer-badge")).toHaveCount(2);

    // 1TB has its own old price
    await page.locator("#category-filter").selectOption("smartphones");
    await page.locator("#more-filters summary").click();
    await page.getByLabel("1TB").check();
    await expect(card.locator(".old-price")).toHaveText("1,738.84 JOD");
    await expect(card.locator(".price")).toHaveText("1,564.96 JOD");

    await page.goto("/pages/product-details.html?id=iphone-17-pro-max");
    await page.getByRole("button", { name: "1TB" }).click();
    await expect(page.locator(".product-right .price")).toHaveText("1,564.96 JOD");
    await expect(page.locator("#product-offer .old-price")).toHaveText("1,738.84 JOD");


    /* End */

    await openDashboard(page, "offers.html");
    await row.locator(".end-offer-btn").click();
    await expect(page.getByText("The original price is back.")).toBeVisible();
    await expect(row).toContainText("1,274.84 JOD");
    await expect(page.locator(".end-offer-btn")).toHaveCount(1);

    await leaveDashboard(page);
    await page.goto("/pages/product-details.html?id=iphone-17-pro-max");
    await page.getByRole("button", { name: "1TB" }).click();
    await expect(page.locator(".product-right .price")).toHaveText("1,738.84 JOD");
    await expect(page.locator("#product-offer")).toBeHidden();
});

test("a customer uses a new coupon until the admin stops it", async function ({ page }) {

    await openDashboard(page, "offers.html");
    await page.locator("#coupon-code").fill("summer20");
    await page.locator("#coupon-percent").fill("20");
    await page.locator("#coupon-form button[type=submit]").click();
    await expect(page.locator("#coupons-body tr").first()).toContainText("SUMMER20");

    await leaveDashboard(page);
    await addToCart(page);
    await page.locator("#coupon-code").fill("Summer20");
    await page.locator("#apply-coupon").click();
    await expect(page.locator("#coupon-message")).toHaveText("Coupon applied! You saved 20%.");
    await expect(page.locator("#cart-total")).toHaveText("602.27 JOD");
    await page.reload();
    await expect(page.locator("#cart-total")).toHaveText("602.27 JOD");

    await openDashboard(page, "offers.html");
    await page.getByLabel("Stop SUMMER20").click();
    await expect(page.getByLabel("Start SUMMER20")).toBeVisible();
    await page.getByLabel("Delete FAYNEX10").click();
    await page.locator("#admin-modal").getByRole("button", { name: "Delete" }).click();
    await expect(page.locator("#coupons-body tr")).toHaveCount(1);

    await leaveDashboard(page);
    await page.goto("/pages/cart.html");
    await expect(page.locator("#coupon-message")).toHaveText("Your coupon is not valid anymore.");
    await expect(page.locator("#cart-total")).toHaveText("752.84 JOD");
});

test("a customer uses a coupon only as many times as the admin allows", async function ({ page }) {

    const row = page.locator("#coupons-body tr").filter({ hasText: "FAYNEX10" });

    async function setUses(value) {
        await openDashboard(page, "offers.html");
        await page.getByLabel("Change the uses of FAYNEX10").click();
        await page.locator("#edit-coupon-uses").fill(value);
        await page.getByRole("button", { name: "Save Changes" }).click();
        await expect(page.getByText("The coupon has been updated.")).toBeVisible();
    }

    async function applyCoupon(message) {
        await addToCart(page);
        await page.locator("#coupon-code").fill("FAYNEX10");
        await page.locator("#apply-coupon").click();
        await expect(page.locator("#coupon-message")).toHaveText(message);
    }

    await setUses("1");
    await expect(row).toContainText("Once");


    /* The First Order */

    await leaveDashboard(page);
    await page.goto("/pages/register.html");
    await registerAndLogIn(page);
    await applyCoupon("Coupon applied! You saved 10%.");
    await page.goto("/pages/checkout.html");
    await placeOrder(page);


    /* The Second Order */

    await applyCoupon("You have already used this coupon.");
    await expect(page.locator("#cart-total")).toHaveText("752.84 JOD");


    /* Without a Limit */

    await setUses("");
    await expect(row).toContainText("No limit");
    await leaveDashboard(page);
    await logInAsCustomer(page);
    await applyCoupon("Coupon applied! You saved 10%.");
});


/* ==================== Sales and Profit ==================== */

test("the reports count the sales of the period and the net profit", async function ({ page }) {

    await openDashboard(page, "reports.html");

    const reports = await page.evaluate(function () {

        const today = new Date();
        const getDate = (months, day, hour) =>
            new Date(today.getFullYear(), today.getMonth() - months, day ?? today.getDate(), hour ?? 12).toISOString();
        const product = { name: "Watch", price: 116, quantity: 2 };

        const orders = [
            // Without tax 200, and the cost is 150
            { orderDate: getDate(0), total: 232, tax: 32, products: [{ ...product, cost: 75 }] },
            // With a coupon: without tax 90, and the cost is 100
            { orderDate: getDate(0, 1, 0), total: 104.4, tax: 14.4, products: [{ ...product, quantity: 1, cost: 100 }] },
            { orderDate: getDate(0), total: 116, tax: 16, products: [{ ...product, cost: 5 }, { ...product, cost: null }] },
            { orderDate: getDate(0), total: 999, tax: 1, status: "Cancelled", products: [{ ...product, cost: 1 }] },
            { orderDate: getDate(2, 1), total: 1160, tax: 160, products: [{ ...product, cost: 0 }] },
            { orderDate: getDate(5, 1), total: 11.6, tax: 1.6, products: [{ ...product, quantity: 1, cost: 4 }] },
            { orderDate: getDate(11, 1), total: 1.16, tax: 0.16, products: [{ ...product, quantity: 1, cost: 0.5 }] },
            { orderDate: getDate(12, 28), total: 5000, tax: 1, products: [{ ...product, cost: 1 }] }
        ];

        return ["month", "3-months", "6-months", "year"].map(function (period) {
            const { parts, ...report } = window.getSalesReport(orders, period);
            const round = value => Math.round(value * 100) / 100;

            return {
                orders: report.orders,
                sales: round(report.sales),
                profit: round(report.profit),
                ordersWithoutCost: report.ordersWithoutCost,
                sameAsBars: round(parts.reduce((sum, part) => sum + part.value, 0)) === round(report.sales)
            };
        });
    });

    expect(reports).toEqual([
        { orders: 3, sales: 452.4, profit: 40, ordersWithoutCost: 1, sameAsBars: true },
        { orders: 4, sales: 1612.4, profit: 1040, ordersWithoutCost: 1, sameAsBars: true },
        { orders: 5, sales: 1624, profit: 1046, ordersWithoutCost: 1, sameAsBars: true },
        { orders: 6, sales: 1625.16, profit: 1046.5, ordersWithoutCost: 1, sameAsBars: true }
    ]);
});

test("a new order shows its profit after the admin enters the cost", async function ({ page }) {

    // This order has no cost: 752.84 with tax
    await createCustomerWithOrder(page);

    await openDashboard(page, "add-product.html?id=apple-watch-ultra");
    await page.locator("#product-cost").fill("500");
    await page.locator("#product-form .save-btn").click();
    await expect(page).toHaveURL(/products\.html/);

    await leaveDashboard(page);
    await logInAsCustomer(page);
    await addToCart(page);
    await page.goto("/pages/checkout.html");
    await fillAddress(page);
    await page.locator("input[name=payment][value=cod]").check();
    await page.locator(".place-order").click();
    await expect(page.locator("#order-number")).toHaveText("#FYN-2");

    // 649 without tax - 500
    await openDashboard(page, "reports.html");
    await page.locator("#report-period").selectOption("This month");
    await expect(page.locator("#report-period-sales")).toHaveText("1,505.68 JOD");
    await expect(page.locator("#report-period-tax")).toHaveText("207.68 JOD");
    await expect(page.locator("#report-period-cost")).toHaveText("500.00 JOD");
    await expect(page.locator("#report-period-profit")).toHaveText("149.00 JOD");
    await expect(page.locator("#report-missing-cost")).toContainText("1 order is not in the profit");

    await page.goto("/dashboard/dashboard.html");

    for (const [period, bars] of [["day", 8], ["3-months", 3], ["year", 12]]) {
        await page.locator("#sales-period").selectOption(period);
        await expect(page.locator("#sales-total")).toHaveText("1,505.68 JOD");
        await expect(page.locator("#sales-profit")).toHaveText("149.00 JOD");
        await expect(page.locator("#sales-chart .bar")).toHaveCount(bars);
    }
});


/* ==================== Keyboard ==================== */

test("the keyboard stays inside an open window", async function ({ page }) {

    await openDashboard(page, "categories.html");

    const addButton = page.locator("#add-category-btn");

    await addButton.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator("#category-name-en")).toBeFocused();

    for (let i = 0; i < 10; i++) {
        await page.keyboard.press("Tab");
        expect(await page.evaluate(() => Boolean(document.activeElement.closest("main, .sidebar")))).toBe(false);
    }

    await page.keyboard.press("Escape");
    await expect(addButton).toBeFocused();
});
