import { test, expect } from "./website.js";
import {
    addToCart, changeOrderStatus, createCustomerWithOrder, customer, fillAddress, getStock, leaveDashboard,
    logInAsCustomer, logOut,
    openDashboard, placeOrder, registerAndLogIn
} from "./customer.js";

/* ==================== Shopping Journey ==================== */

test("a guest creates an account and places an order", async function ({ page }) {

    await addToCart(page);
    await expect(page.locator("#cart-total")).toHaveText("752.84 JOD");
    await page.locator("#checkout-btn").click();

    // Guests must log in first, then they return to the checkout
    await expect(page).toHaveURL(/login\.html\?checkout=true/);
    // login.js adds the way back to the link
    await page.locator('a[href="register.html?checkout=true"]').click();
    await registerAndLogIn(page);

    await expect(page).toHaveURL(/checkout\.html/);
    await expect(page.locator("#checkout-total")).toHaveText("752.84 JOD");
    await expect(page.locator("#checkout-discount-row")).toBeHidden();
    await placeOrder(page);

    await page.getByRole("link", { name: "View My Orders" }).click();

    const order = page.locator(".order-item");

    await expect(order).toHaveCount(1);
    await expect(order).toContainText("752.84 JOD");
    await expect(order.locator(".status")).toHaveText("Pending");
});


/* ==================== Product Images ==================== */

test("every product and category image is a square with a white background", async function ({ page }) {

    await page.goto("/pages/shop.html");

    const images = await page.evaluate(function () {

        const files = window.getStoreProducts()
            .flatMap(product => [product.image, ...product.colors.map(color => color.image)])
            .concat(window.getStoreCategories().map(category => category.image));

        return Promise.all([...new Set(files)].map(async function (file) {

            const image = new Image();
            image.src = "../images/" + file;
            await image.decode();

            const canvas = document.createElement("canvas");
            const context = canvas.getContext("2d");

            canvas.width = image.width;
            canvas.height = image.height;
            context.drawImage(image, 0, 0);

            // The four corners
            const last = image.width - 1;
            const corners = [[0, 0], [last, 0], [0, last], [last, last]]
                .map(([x, y]) => Math.min(...context.getImageData(x, y, 1, 1).data));

            return { file, isSquare: image.width === image.height, isWhite: Math.min(...corners) > 250 };
        }));
    });

    expect(images.length).toBeGreaterThan(14);
    expect(images.filter(image => !image.isSquare || !image.isWhite)).toEqual([]);
});


/* ==================== Cart ==================== */

test("the cart changes the quantity and uses the coupon", async function ({ page }) {

    await addToCart(page);

    await page.getByLabel("Increase quantity").click();
    await expect(page.locator("#cart-subtotal")).toHaveText("1,505.68 JOD");

    await page.locator("#coupon-code").fill("WRONG");
    await page.locator("#apply-coupon").click();
    await expect(page.locator("#cart-total")).toHaveText("1,505.68 JOD");
    await expect(page.locator("#discount-row")).toBeHidden();

    // 1,505.68 - 10%, and 16% of the price without tax is tax
    await page.locator("#coupon-code").fill("FAYNEX10");
    await page.locator("#apply-coupon").click();
    await expect(page.locator("#discount-row")).toBeVisible();
    await expect(page.locator("#cart-discount")).toHaveText("-150.57 JOD");
    await expect(page.locator("#cart-total")).toHaveText("1,355.11 JOD");
    await expect(page.locator("#cart-tax")).toHaveText("186.91 JOD");

    await page.locator("#clear-coupon").click();
    await page.getByLabel("Decrease quantity").click();
    await expect(page.locator("#cart-total")).toHaveText("752.84 JOD");

    // 20 are in stock, but one order can have only 5
    await page.getByLabel("Product quantity").fill("50");
    await page.getByLabel("Product quantity").press("Tab");
    await expect(page.getByText("You can order up to 5 pieces of Apple Watch Ultra in one order.")).toBeVisible();
    await expect(page.getByLabel("Product quantity")).toHaveValue("5");

    await page.goto("/pages/product-details.html?id=apple-watch-ultra");
    await page.locator(".add-cart-btn").click();
    await expect(page.getByText("You can order up to 5 pieces of Apple Watch Ultra in one order.")).toBeVisible();
    await expect(page).toHaveURL(/product-details/);
    await page.goto("/pages/cart.html");
    await expect(page.getByLabel("Product quantity")).toHaveValue("5");

    await page.getByLabel("Remove product").click();
    await expect(page.locator("#cart-total")).toHaveText("0.00 JOD");
});


/* ==================== Search and Filters ==================== */

test("the ready questions suggest what fits the budget", async function ({ page }) {

    await page.goto("/pages/shop.html");
    await page.locator(".assistant-button").click();

    const names = page.locator(".assistant-products strong");

    if (process.env.WITH_SERVER) {
        await page.getByRole("button", { name: "Ready questions" }).click();
    }

    async function ask(category, budget) {
        await page.getByLabel("What do you need?").selectOption(category);
        await page.getByLabel("Your budget").selectOption(budget);
        await page.getByRole("button", { name: "Show suggestions" }).click();
    }

    // 219 and 369 before the tax, and nothing above the budget
    await ask("Smartphones", "Up to 500 JOD");
    await expect(names).toHaveText(["Samsung Galaxy A56", "Redmi Note 14 Pro 5G"]);

    // The cheapest television costs 300.44, so it says that it is only the closest
    await ask("TVs", "Up to 250 JOD");
    await expect(page.locator(".assistant-message").last()).toContainText("Nothing fits this budget");
    await expect(names.last()).toHaveText("Samsung Crystal UHD TV");

    // The chat needs the server and a login
    await expect(page.locator(".assistant-window textarea")).toHaveCount(0);

    if (!process.env.WITH_SERVER) {
        await expect(page.getByRole("link", { name: "Chat with the AI in the live store" })).toBeVisible();
    }

    await page.keyboard.press("Escape");
    await expect(page.locator(".assistant-window")).toBeHidden();
    await expect(page.locator(".assistant-button")).toBeFocused();

    await page.locator(".assistant-button").click();
    await names.last().click();
    await expect(page.locator(".product-right h1")).toHaveText("Samsung Crystal UHD TV");
});

test("the assistant button does not cover the buttons to buy", async function ({ page }) {

    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto("/pages/product-details.html?id=apple-watch-ultra");

    const assistant = page.locator(".assistant-button");

    for (const name of [".add-cart-btn", ".buy-btn"]) {

        // The button to buy is exactly in the place of the assistant
        await page.locator(name).evaluate(function (button) {
            window.scrollBy({ top: button.getBoundingClientRect().top - window.innerHeight + 110, behavior: "instant" });
        });

        await expect.poll(async function () {
            const [box, other] = [await assistant.boundingBox(), await page.locator(name).boundingBox()];
            return box.y + box.height <= other.y || box.y >= other.y + other.height;
        }).toBe(true);
    }

    await expect(assistant).toHaveText(/Help/);
    await expect(assistant).toBeInViewport({ ratio: 1 });
});

test("the cart fits a phone, and gets smaller when the stock does", async function ({ page }) {

    await page.setViewportSize({ width: 360, height: 740 });
    await addToCart(page);
    await page.getByLabel("Product quantity").fill("3");
    await page.getByLabel("Product quantity").press("Tab");

    for (const name of [".cart-row-total", ".remove-btn", ".cart-quantity-box"]) {
        const { x, width } = await page.locator(name).boundingBox();

        expect(x).toBeGreaterThanOrEqual(0);
        expect(x + width).toBeLessThanOrEqual(360);
    }

    expect(await page.evaluate(() => document.querySelector(".cart-items").scrollWidth
        <= document.querySelector(".cart-items").clientWidth)).toBe(true);
});

test("images of the shop load when the customer is near them", async function ({ page }) {

    await page.goto("/pages/shop.html");
    await expect(page.locator(".product-card img").last()).toHaveAttribute("loading", "lazy");
    await expect(page.locator("body")).not.toHaveClass(/is-loading/);
});

test("a phone number with spaces and Arabic digits is accepted", async function ({ page }) {

    await page.goto("/pages/register.html");
    await page.locator("#register-phone").fill("٠٧٩ ١٢٣ ٤٥٦٧");
    await page.locator("#register-phone").press("Tab");
    await expect(page.locator("#register-phone")).toHaveValue("0791234567");
});

test("the Back button after an order does not open an empty checkout", async function ({ page }) {

    await createCustomerWithOrder(page);
    await page.goBack();
    await expect(page).toHaveURL(/cart\.html/);
    await expect(page.locator(".empty-cart")).toBeVisible();
});

test("the search knows other ways to write the same word", async function ({ page }) {

    const names = page.locator(".products-container .product-card:visible h3");

    await page.goto("/pages/shop.html");

    // Both are "Samsung"
    for (const word of ["سامسونج", "سامسونغ"]) {
        await page.locator("#product-search").fill(word);
        await expect(names.first()).toHaveText("Samsung Galaxy S26");
        await expect(page.locator("#products-count")).toContainText("10");
    }

    for (const word of ["headphones", "headph", "earbuds", "سماعات", "سماعة"]) {
        await page.locator("#product-search").fill(word);
        await expect(names).toHaveText(["Sony WH-1000XM6", "AirPods 4", "AirPods Pro 3", "AirPods Max"]);
    }
});

test("the shop searches, filters, and sorts products", async function ({ page }) {

    const products = page.locator(".products-container .product-card:visible");
    const names = products.locator("h3");

    await page.goto("/pages/shop.html");
    await expect(products).toHaveCount(8);


    /* Search */

    await page.locator("#product-search").fill("sony");
    await expect(names).toHaveText([
        "Sony WH-1000XM6", "Sony BRAVIA 8", "PlayStation 5", "PlayStation 5 Pro", "DualSense Controller"
    ]);

    // The category, the brand, and the words of the description, in both languages
    await page.locator("#product-search").fill("apple laptop");
    await expect(names).toHaveText(["MacBook Neo", "MacBook Air 13 M5", "MacBook Air 15 M5"]);
    await page.locator("#product-search").fill("لابتوب");
    await expect(names.first()).toHaveText("MacBook Pro M5");
    await page.locator("#product-search").fill("سماعات");
    await expect(names.filter({ hasText: "AirPods 4" })).toBeVisible();

    await page.locator("#product-search").fill("nothing like this");
    await expect(products).toHaveCount(0);
    await expect(page.locator("#no-products")).toBeVisible();

    await page.locator("#clear-filters").click();
    await expect(products).toHaveCount(8);


    /* Category and Price */

    await page.locator("#category-filter").selectOption("gaming");
    await page.locator("#sort-products").selectOption("price-low");
    await expect(names.first()).toHaveText("DualSense Controller");

    await page.locator("#sort-products").selectOption("price-high");
    await expect(names.first()).toHaveText("ASUS ROG Strix");


    /* Pages */

    await page.locator("#category-filter").selectOption("all");
    await page.locator("#products-per-page").selectOption("4");
    await expect(names.first()).toHaveText("Lenovo ThinkPad X1 Carbon");
    await expect(products).toHaveCount(4);

    await page.locator("#next-page").click();
    await expect(names.last()).toHaveText("MacBook Air 15 M5");
    await expect(products).toHaveCount(4);
});


test("the search and filters are still there after the Back button", async function ({ page }) {

    const products = page.locator(".products-container .product-card:visible");
    const names = products.locator("h3");

    await page.goto("/pages/shop.html");
    await page.locator("#category-filter").selectOption("smartphones");
    await page.locator("#sort-products").selectOption("price-high");
    await page.locator("#products-per-page").selectOption("4");
    await page.locator("#more-filters summary").click();
    await page.getByLabel("256GB").check();
    await page.locator("#price-min").fill("300");
    await page.locator("#product-search").fill("galaxy");
    await page.locator("#product-search").fill("");
    await page.locator("#next-page").click();

    const shown = await names.allTextContents();

    await products.first().getByRole("link").first().click();
    await expect(page).toHaveURL(/product-details/);
    await page.goBack();

    await expect(names).toHaveText(shown);
    await expect(page.locator("#filters-count")).toHaveText("2");
    await expect(page.locator("#category-filter")).toHaveValue("smartphones");
    await expect(page.getByLabel("256GB")).toBeChecked();
    await expect(page.locator(".page-number.active")).toHaveText("2");

    await page.locator("#clear-all-filters").click();
    await expect(page).toHaveURL(/shop\.html\?show=4$/);
});


test("the shop filters by price, options, and specifications", async function ({ page }) {

    const products = page.locator(".products-container .product-card:visible");
    const names = products.locator("h3");
    const groups = page.locator("#category-filters legend");
    const count = page.locator("#filters-count");

    await page.goto("/pages/shop.html");
    await page.locator("#more-filters summary").click();


    /* Price With Tax */

    await expect(page.locator("#price-min")).toHaveAttribute("placeholder", "45");
    await page.locator("#price-max").fill("90");
    await expect(names).toHaveText(["Keychron K2 Keyboard", "Anker Power Bank 20,000", "DualSense Controller"]);
    await expect(count).toHaveText("1");
    await page.locator("#price-max").fill("");
    await expect(count).toBeHidden();
    await expect(products).toHaveCount(8);


    /* Only the values that the phones have */

    await expect(groups).toHaveCount(0);
    await page.locator("#category-filter").selectOption("smartphones");
    await expect(groups).toHaveText(["Color", "Storage", "Processor", "Memory", "Screen", "Camera", "Battery"]);
    await expect(page.getByRole("group", { name: "Storage" }).locator("label")).toHaveText(["128GB", "256GB", "512GB", "1TB"]);

    // The card shows the price of 1TB
    await page.getByLabel("1TB").check();
    await expect(names).toHaveText(["iPhone 17 Pro Max", "iPhone Air", "iPhone 17 Pro", "Samsung Galaxy S26 Ultra"]);
    await expect(products.first().locator(".price")).toHaveText("1,738.84 JOD");
    await expect(products.first().locator(".old-price")).toHaveText("");

    // 512GB or 1TB, and the price is for the same option
    await page.getByLabel("512GB").check();
    await page.locator("#price-max").fill("920");
    await expect(names).toHaveText(["Samsung Galaxy S26", "iPhone 17e", "Xiaomi 15T Pro", "Redmi Note 14 Pro 5G"]);
    await expect(products.first().locator(".price")).toHaveText("915.24 JOD");

    await page.getByLabel("Apple A19 Pro").check();
    await expect(page.locator("#no-products")).toBeVisible();
    await expect(count).toHaveText("3");


    /* Clear */

    await page.locator("#clear-all-filters").click();
    await expect(products).toHaveCount(8);
    await expect(count).toBeHidden();
    await expect(page.locator("#price-max")).toHaveValue("");
    await expect(products.filter({ hasText: "iPhone 17 Pro Max" }).locator(".price")).toHaveText("1,274.84 JOD");
});


test("a category link opens the shop with its products", async function ({ page }) {

    await page.goto("/pages/shop.html?category=laptops");

    const names = page.locator(".products-container .product-card:visible h3");

    await expect(names.first()).toHaveText("MacBook Pro M5");
    await expect(names.filter({ hasText: "iPhone" })).toHaveCount(0);
});


/* ==================== Models ==================== */

test("the customer goes from one iPhone model to another", async function ({ page }) {

    await page.goto("/pages/product-details.html?id=iphone-17");

    const models = page.locator("#models a");

    await expect(models).toHaveText(["iPhone 17e", "iPhone 17", "Air", "Pro", "Pro Max"]);
    await models.filter({ hasText: "Pro Max" }).click();
    await expect(page.locator(".product-right h1")).toHaveText("iPhone 17 Pro Max");
    await expect(models.last()).toHaveAttribute("aria-current", "true");
});


/* ==================== Options Window ==================== */

test("a product with options asks for them before the cart", async function ({ page }) {

    await page.goto("/pages/shop.html");
    await page.locator(".product-card").filter({ hasText: "iPhone" }).first()
        .getByText("Add to Cart").click();

    const optionsWindow = page.locator(".options-window");

    await expect(optionsWindow).toBeVisible();
    await optionsWindow.locator(".options-values button").last().click();

    const price = await optionsWindow.locator(".options-price").textContent();

    await optionsWindow.locator(".options-add-btn").click();
    await expect(page).toHaveURL(/cart\.html/);
    expect(parseFloat((await page.locator("#cart-subtotal").textContent()).replace(",", "")))
        .toBe(parseFloat(price.replace(",", "")));
});


test("a cart from before the new options still works", async function ({ page }) {

    await page.goto("/pages/shop.html");
    await page.evaluate(() => localStorage.setItem("faynexCart", JSON.stringify([{
        id: "iphone-17-pro-max", name: "iPhone 17 Pro Max", price: 1499, image: "../images/iphone17proMaxBlack.jpg",
        color: "Black", storage: "1TB", quantity: 1
    }])));

    await page.goto("/pages/cart.html");
    await expect(page.locator(".product-choice p")).toHaveText(["Color: Black", "Storage: 1TB"]);
    await page.getByLabel("Product quantity").fill("50");
    await page.getByLabel("Product quantity").press("Tab");
    await expect(page.getByLabel("Product quantity")).toHaveValue("5");
});


/* ==================== Pay With a Card ==================== */

test("a wrong card is refused and a correct card places the order", async function ({ page }) {

    test.skip(Boolean(process.env.WITH_SERVER), "The card is written on the page of PayTabs (server/payments.spec.js)");

    await page.goto("/pages/register.html");
    await registerAndLogIn(page);
    await addToCart(page);
    await page.goto("/pages/checkout.html");
    await fillAddress(page);

    const nextYear = String(new Date().getFullYear() + 1).slice(2);

    let sentData = "";

    page.on("request", request => {
        sentData += request.postData() ?? "";
    });

    async function pay({ number = "4242424242424242", expiry = `12${nextYear}`, cvv = "123" }) {
        await page.locator("#cardholder-name").fill("Ahmad Test");
        await page.locator("#card-number").fill(number);
        await page.locator("#card-expiry").fill(expiry);
        await page.locator("#card-cvv").fill(cvv);
        await page.locator(".place-order").click();
    }

    async function expectRefused(field) {
        await expect(page.locator(`${field}:invalid`)).toHaveCount(1);
        await expect(page).toHaveURL(/checkout\.html/);
        expect(await page.evaluate(() => localStorage.getItem("faynexOrders"))).toBeNull();
    }

    await pay({ number: "4242424242424241" });
    await expectRefused("#card-number");

    await pay({ expiry: "0120" });
    await expectRefused("#card-expiry");

    await pay({ cvv: "12" });
    await expectRefused("#card-cvv");

    // This number is only for tests, it is not a real card
    await pay({});
    await expect(page.locator("#order-number")).toHaveText("#FYN-1");

    // The card must never be saved or sent
    const savedData = await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }));

    expect((savedData + sentData).replace(/ /g, "")).not.toContain("4242424242424242");

    await page.goto("/pages/profile.html#orders");
    await page.locator(".details-btn").click();
    await expect(page.locator("#order-details-modal")).toContainText("Credit / Debit Card");
});


/* ==================== Cancel an Order ==================== */

test("cancelling an order returns the stock", async function ({ page }) {

    await createCustomerWithOrder(page);
    await page.goto("/pages/profile.html#orders");
    expect(await getStock(page, "apple-watch-ultra")).toBe(19);

    await page.locator(".details-btn").click();
    await expect(page.locator(".order-modal").first()).toContainText("Apple Watch");
    await page.keyboard.press("Escape");

    await page.locator(".cancel-order-btn").click();
    await page.locator(".order-modal").getByRole("button", { name: "Yes, Cancel" }).click();

    await expect(page.locator(".order-item .status")).toHaveText("Cancelled");
    expect(await getStock(page, "apple-watch-ultra")).toBe(20);
});


/* ==================== Reviews ==================== */

// The admin delivers the order, and the customer comes back
async function receiveOrder(page) {
    await changeOrderStatus(page, "Delivered");
    await leaveDashboard(page);
    await logInAsCustomer(page);
}

test("a customer writes and deletes a review", async function ({ page }) {

    // An order that did not arrive can still be cancelled
    await createCustomerWithOrder(page);
    await page.goto("/pages/product-details.html?id=apple-watch-ultra");
    await expect(page.locator("#review-buyers-note")).toBeVisible();
    await expect(page.locator("#review-form")).toBeHidden();

    await receiveOrder(page);
    await page.goto("/pages/product-details.html?id=apple-watch-ultra");

    await page.getByLabel("4 stars").click();
    await page.locator("#review-comment").fill("Very good watch");
    await page.locator("#review-submit-btn").click();

    await expect(page.locator("#reviews-average")).toHaveText("4.0");
    await expect(page.locator("#reviews-list")).toContainText("Very good watch");
    await expect(page.locator("#reviews-list")).toContainText("Verified Purchase");


    /* Only Stars */

    await page.locator("#review-comment").fill("");
    await page.getByLabel("2 stars").click();
    await page.locator("#review-submit-btn").click();

    await expect(page.locator("#reviews-average")).toHaveText("2.0");
    await expect(page.locator(".review-item p")).toHaveCount(0);

    await page.locator("#review-delete-btn").click();
    await expect(page.locator(".review-item")).toHaveCount(0);


    /* A Product Nobody Bought */

    await page.goto("/pages/product-details.html?id=playstation-6");
    await expect(page.locator("#review-buyers-note")).toBeVisible();
    await expect(page.locator("#review-form")).toBeHidden();
});

test("the comment box grows with the text", async function ({ page }) {
    await createCustomerWithOrder(page);
    await receiveOrder(page);
    await page.goto("/pages/product-details.html?id=apple-watch-ultra");

    const box = page.locator("#review-comment");
    const getHeight = async () => (await box.boundingBox()).height;

    // The form shows after the reviews arrive
    await expect(box).toBeVisible();
    const firstHeight = await getHeight();

    await box.fill("One line");
    expect(await getHeight()).toBe(firstHeight);

    await box.fill("Line\n".repeat(8));
    expect(await getHeight()).toBeGreaterThan(firstHeight);

    await box.fill("Line\n".repeat(90));
    expect(await getHeight()).toBe(260);
});


/* ==================== Edit Profile ==================== */

test("a customer edits the profile", async function ({ page }) {

    await page.goto("/pages/register.html");
    await registerAndLogIn(page);
    await page.goto("/pages/profile.html");

    await page.locator("#tab-settings").click();
    await page.locator("#edit-first-name").fill("Omar");
    await page.locator("#profile-edit-form button[type=submit]").click();

    await expect(page.locator("#profile-full-name")).toHaveText("Omar Test");
});

test("a customer adds and removes a picture", async function ({ page }) {

    await page.goto("/pages/register.html");
    await registerAndLogIn(page);
    await page.goto("/pages/profile.html");

    const picture = page.locator("#account-picture");

    await expect(page.getByRole("button", { name: "Change", exact: true })).toBeVisible();
    await expect(page.locator("#remove-picture-btn")).toBeHidden();
    await page.locator("#picture-input").setInputFiles("package.json");
    await expect(page.getByText("This image could not be read.")).toBeVisible();

    await page.locator("#picture-input").setInputFiles("images/FAYNEX-logo.png");
    await expect(page.getByText("Your new picture has been saved.")).toBeVisible();
    await page.reload();
    await expect(picture).not.toHaveAttribute("src", /profile\.png/);
    expect(await picture.evaluate(image => image.decode().then(() => image.naturalWidth))).toBeGreaterThan(0);

    await page.locator("#remove-picture-btn").click();
    await expect(picture).toHaveAttribute("src", /profile\.png/);
});

test("a customer changes the email", async function ({ page }) {

    const newEmail = "new@example.com";

    await page.goto("/pages/register.html");
    await registerAndLogIn(page);
    await page.goto("/pages/profile.html#settings");

    const changeEmail = page.locator("#email-form button[type=submit]");

    await page.locator("#new-email").fill(newEmail);
    await page.locator("#confirm-email").fill("other@example.com");
    await page.locator("#email-password").fill("wrong-password-1");
    await changeEmail.click();
    expect(await page.locator("#confirm-email").evaluate(input => input.validationMessage))
        .toBe("Emails do not match.");

    await page.locator("#confirm-email").fill("New@example.com");
    await changeEmail.click();
    await expect(page.getByText("The current password is incorrect.")).toBeVisible();

    await page.locator("#email-password").fill(customer.password);
    await changeEmail.click();
    await expect(page.locator("#current-email")).toHaveText(newEmail);

    await logOut(page);
    await page.locator("#login-email").fill(newEmail);
    await page.locator("#login-password").fill(customer.password);
    await page.locator("#login-form button[type=submit]").click();
    await expect(page).toHaveURL(/index\.html/);
});


/* ==================== Delete the Account ==================== */

test("a customer deletes the account, and the store keeps the order without a name", async function ({ page }) {

    await createCustomerWithOrder(page);

    async function deleteAccount() {
        await page.goto("/pages/profile.html#settings");
        await page.locator("#delete-password").fill(customer.password);
        await page.locator("#delete-account-form button[type=submit]").click();
        await page.locator("dialog").getByRole("button", { name: "Delete" }).click();
    }

    async function setOrderStatus(status) {
        await openDashboard(page, "orders.html");
        await page.locator("#orders-body .edit-btn").click();
        await page.locator("#admin-modal select").selectOption(status);
        await page.locator("#admin-modal .modal-save-btn").click();
        await expect(page.locator("#orders-body .status")).toHaveText(status);
    }

    await deleteAccount();
    await expect(page.getByText("You have an order that has not arrived yet.")).toBeVisible();

    await setOrderStatus("Delivered");
    await logInAsCustomer(page);
    await deleteAccount();
    await expect(page.getByText("Your account has been deleted.")).toBeVisible();

    await page.locator("#login-email").fill(customer.email);
    await page.locator("#login-password").fill(customer.password);
    await page.locator("#login-form button[type=submit]").click();
    await expect(page.getByText("The email or password is incorrect.")).toBeVisible();

    await openDashboard(page, "orders.html");
    await expect(page.locator("#orders-body")).toContainText("Deleted Customer");
    await expect(page.locator("#orders-body")).toContainText("752.84");
    await page.goto("/dashboard/customers.html");
    await expect(page.locator("#total-customers")).toHaveText("0 Customers");
});


/* ==================== Change Password ==================== */

test("a customer changes the password", async function ({ page }) {

    const newPassword = `${customer.password}-new`;

    async function logIn(password) {
        await page.locator("#login-email").fill(customer.email);
        await page.locator("#login-password").fill(password);
        await page.locator("#login-form button[type=submit]").click();
    }

    await page.goto("/pages/register.html");
    await registerAndLogIn(page);
    await page.goto("/pages/profile.html#settings");

    await page.locator("#current-password").fill("wrong-password-1");
    await page.locator("#new-password").fill(newPassword);
    await page.locator("#confirm-new-password").fill(newPassword);
    await page.locator("#password-form button[type=submit]").click();
    await expect(page.getByText("The current password is incorrect.")).toBeVisible();

    await page.locator("#current-password").fill(customer.password);
    await page.locator("#password-form button[type=submit]").click();
    await expect(page.getByText("Your password has been changed.")).toBeVisible();

    await logOut(page);

    await logIn(customer.password);
    await expect(page.getByText("The email or password is incorrect.")).toBeVisible();

    await logIn(newPassword);
    await expect(page).toHaveURL(/index\.html/);
});


/* ==================== Wrong Password ==================== */

test("a wrong password does not log in", async function ({ page }) {

    await page.goto("/pages/login.html");
    await page.locator("#login-email").fill("nobody@example.com");
    await page.locator("#login-password").fill("wrong-password-1");
    await page.locator("#login-form button[type=submit]").click();

    await expect(page.locator(".notification-content, .faynex-notification").first()).toBeVisible();
    await expect(page).toHaveURL(/login\.html/);
});


/* ==================== Wishlist ==================== */

test("a guest cannot save to the wishlist", async function ({ page }) {

    await page.goto("/pages/shop.html");
    await page.locator(".favorite-btn").first().click();

    await expect(page.getByText("Please log in to save products to your wishlist.")).toBeVisible();
    await expect(page.locator(".favorite-btn.is-favorite")).toHaveCount(0);
});


test("saving a product opens the wishlist", async function ({ page }) {
    await page.goto("/pages/register.html");
    await registerAndLogIn(page);

    await page.goto("/pages/shop.html");
    await page.locator(".favorite-btn").first().click();

    await expect(page).toHaveURL(/profile\.html#wishlist/);
    await expect(page.locator("#wishlist-container .product-card")).toHaveCount(1);
});


/* ==================== Navbar ==================== */

test("the navbar marks the open page", async function ({ page }) {
    for (const [path, name] of [["/", "Home"], ["/index.html", "Home"], ["/pages/shop.html?search=tv", "Shop"]]) {
        await page.goto(path);
        await expect(page.locator(".nav-links [aria-current=page]")).toHaveText([name]);
    }

    await page.goto("/pages/cart.html");
    await expect(page.locator(".nav-links [aria-current=page]")).toHaveCount(0);
});


/* ==================== Password Field ==================== */

test("the password can be shown, and loses the spaces around it", async function ({ page }) {
    await page.goto("/pages/register.html");

    const password = page.locator("#register-password");

    await password.fill("  secret 123 ");
    await page.locator("#register-phone").focus();
    await expect(password).toHaveValue("secret 123");

    await page.getByRole("button", { name: "Show password" }).first().click();
    await expect(password).toHaveAttribute("type", "text");

    await page.getByRole("button", { name: "Hide password" }).click();
    await expect(password).toHaveAttribute("type", "password");
});


/* ==================== Logout ==================== */

test("logging out asks first", async function ({ page }) {
    await page.goto("/pages/register.html");
    await registerAndLogIn(page);
    await expect(page).toHaveURL(/index\.html/);

    await page.goto("/pages/profile.html");
    await page.locator("#logout-link").click();
    await page.getByRole("button", { name: "Cancel" }).click();
    await expect(page.locator(".options-window")).toHaveCount(0);

    await page.reload();
    await expect(page.locator("#profile-full-name")).toHaveText("Ahmad Test");

    await logOut(page);
});


/* ==================== Contact ==================== */

test("a visitor sends a message", async function ({ page }) {

    await page.goto("/pages/contact.html");
    await page.locator("#contact-name").fill("Ahmad Test");
    await page.locator("#contact-email").fill("test@example.com");
    await page.locator("#contact-subject").fill("Delivery");
    await page.locator("#contact-message").fill("How long is the delivery?");
    await page.locator("#contact-form button[type=submit]").click();

    await expect(page.getByText("We received your message")).toBeVisible();
    await expect(page.locator("#contact-message")).toHaveValue("");
});

test("the numbers of the profile stay inside their card", async function ({ page }) {

    await page.goto("/pages/register.html");
    await registerAndLogIn(page);

    // Phone, tablet, and small computer screens
    for (const width of [375, 800, 1010, 1200]) {
        await page.setViewportSize({ width, height: 800 });
        await page.goto("/pages/profile.html");

        const card = await page.locator(".profile-stats").boundingBox();
        const box = await page.locator(".stat-box").last().boundingBox();
        const label = await page.locator(".stat-box").last().evaluate(element => element.scrollWidth <= element.clientWidth);

        expect(box.x + box.width).toBeLessThanOrEqual(card.x + card.width + 1);
        expect(label).toBe(true);
    }
});


test("the links of the navbar do not touch the logo or the icons", async function ({ page }) {

    // A tablet, and a phone on its side
    for (const width of [769, 844, 992]) {
        await page.setViewportSize({ width, height: 390 });
        await page.goto("/");

        const logo = await page.locator(".logo img").boundingBox();
        const firstLink = await page.locator(".nav-links a").first().boundingBox();
        const lastLink = await page.locator(".nav-links a").last().boundingBox();
        const icons = await page.locator(".nav-icons").boundingBox();

        expect(firstLink.x - logo.x - logo.width).toBeGreaterThan(10);
        expect(icons.x - lastLink.x - lastLink.width).toBeGreaterThan(10);
    }
});


/* ==================== Keyboard Only ==================== */

async function tabTo(page, locator) {

    for (let i = 0; i < 100; i++) {

        if (await locator.evaluate(element => element === document.activeElement)) {
            return;
        }

        await page.keyboard.press("Tab");
    }

    throw new Error("The keyboard does not reach it");
}

test("a customer orders with the keyboard only", async function ({ page }) {

    await page.goto("/pages/register.html");
    await registerAndLogIn(page);
    await page.goto("/pages/product-details.html?id=apple-watch-ultra");

    await expect(page.locator("body")).not.toHaveClass(/is-loading/);
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Skip to the content" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("#main-content")).toBeFocused();
    expect(page.url()).not.toContain("#");

    await tabTo(page, page.locator(".add-cart-btn"));
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/cart\.html/);
    await expect(page.locator("#cart-total")).toHaveText("752.84 JOD");

    await tabTo(page, page.locator("#checkout-btn"));
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/checkout\.html/);

    await tabTo(page, page.getByLabel("Governorate"));
    await page.keyboard.type("Amman");
    await expect(page.getByLabel("Governorate")).toHaveValue("Amman");
    await tabTo(page, page.getByLabel("Street Address"));
    await page.keyboard.type("Street 1");
    await tabTo(page, page.getByLabel("Credit / Debit Card"));
    await page.keyboard.press("ArrowDown");
    await expect(page.getByLabel("Cash on Delivery")).toBeChecked();
    await tabTo(page, page.locator(".place-order"));
    await page.keyboard.press("Enter");
    await expect(page.locator("#order-number")).toHaveText(/^#?FYN-1$/);


    /* The Window of the Order */

    await page.goto("/pages/profile.html#orders");

    const details = page.getByRole("button", { name: "View Details" });

    await details.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator(".order-modal-content")).toBeFocused();

    // The page behind it cannot be reached
    for (let i = 0; i < 6; i++) {
        await page.keyboard.press("Tab");
        expect(await page.evaluate(() => Boolean(document.activeElement.closest("main, .navbar, footer")))).toBe(false);
    }

    await page.keyboard.press("Escape");
    await expect(details).toBeFocused();
});

test("screen readers get the messages of the store", async function ({ page }) {

    await page.goto("/index.html");

    const area = page.locator(".notification-area");

    // It is there before the message
    await expect(area).toHaveAttribute("aria-live", "polite");
    await page.locator("#newsletter-subscribe").click();
    await expect(area.locator(".faynex-notification")).toContainText("Please enter your email address.");
});


/* ==================== Slow Connection ==================== */

test("a form that is sent before the scripts are ready still works", async function ({ page }) {

    await page.goto("/pages/register.html");
    await registerAndLogIn(page);
    await logOut(page);

    // login.js arrives late
    let sendScript;
    const isAsked = new Promise(resolve => {
        page.route("**/js/login.js", async function (route) {
            resolve();
            await new Promise(send => sendScript = send);
            await route.continue();
        });
    });

    await page.goto("/pages/login.html", { waitUntil: "commit" });
    await isAsked;
    await page.locator("#login-email").fill(customer.email);
    await page.locator("#login-password").fill(customer.password);

    const addresses = [];
    page.on("framenavigated", frame => addresses.push(frame.url()));

    await page.locator("#login-password").press("Enter");
    await page.waitForTimeout(300);
    expect(addresses).toEqual([]);

    sendScript();
    await expect(page).toHaveURL(/index\.html/);
    expect(addresses.join()).not.toContain("password");
});
