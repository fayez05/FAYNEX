import { globSync, readFileSync } from "node:fs";
import { test, expect } from "./website.js";
import {
    addToCart, createCustomerWithOrder, customer, openDashboard, placeOrder, registerAndLogIn
} from "./customer.js";
import { findOtherWords, texts } from "./texts.js";

const html = page => page.locator("html");

// The pages that have a translation
const TRANSLATED_PAGES = ["/index.html", "/404.html", ...globSync("pages/*.html").map(path => "/" + path.replaceAll("\\", "/"))];

// Written by the admin
const PRODUCT_DATA = [
    ".product-card h3", ".product-card img", ".category-card", ".customer-category-card h2",
    ".customer-category-card p", ".customer-category-card img", "#category-filter option", "#category-filters",
    ".product-right h1", ".description", ".product-features", ".product-options [data-color]", "#other-options",
    "#specifications-body", "#breadcrumb-product", ".product-gallery img", ".product-left img", ".related-card",
    ".cart-product", ".checkout-product-info", ".checkout-product-details", ".order-product-row"
];


/* ==================== The Files ==================== */

// "cart.items_one" and "cart.items_other" are one name
const getNames = list => [...new Set(Object.keys(list).map(name => name.replace(/_(one|two|few|many|other)$/, "")))].sort();
const getValues = text => (text.match(/\{\{\w+\}\}/g) ?? []).sort().join();

test("both languages have the same texts", function () {

    expect(getNames(texts.ar)).toEqual(getNames(texts.en));

    for (const [name, text] of Object.entries(texts.en)) {
        const arabic = texts.ar[name] ?? texts.ar[name.replace(/_\w+$/, "_other")];

        expect(arabic.trim(), name).not.toBe("");

        // "One review" does not need the number
        if (!name.endsWith("_one")) {
            expect(getValues(arabic), name).toBe(getValues(text));
        }
    }
});

test("every name in the code has a text, and every text is used", function () {

    const files = globSync(["*.html", "pages/*.html", "dashboard/*.html", "js/*.js"]);
    const code = files.map(file => readFileSync(file, "utf8")).join("\n");
    const names = getNames(texts.en);

    const usedNames = [...code.matchAll(/data-i18n(?:-[\w-]+)?="([^"$]+)"|\bt\("([\w.]+)"[,)]/g)]
        .map(match => match[1] ?? match[2])
        // The examples in the comments of js/i18n.js
        .filter(name => !["cart.title", "cart.itemsLeft", "login.emailHint"].includes(name));

    expect([...new Set(usedNames)].filter(name => !names.includes(name))).toEqual([]);
    // t(`status.${status}`) uses every name that starts with "status."
    const groups = [...code.matchAll(/`([\w]+\.)\$\{/g)].map(match => match[1]);
    const isUsed = name => code.includes(`"${name}"`) || groups.some(group => name.startsWith(group));

    expect(names.filter(name => !isUsed(name))).toEqual([]);
});


/* ==================== The Pages ==================== */

for (const [language, locale] of [["ar", "ar-JO"], ["en", "en-US"]]) {

    test.describe(`with a browser in ${locale}`, function () {

        test.use({ locale });

        for (const path of TRANSLATED_PAGES) {

            test(`${path} has only one language`, async function ({ page }) {

                await page.goto(path);
                await expect(html(page)).toHaveAttribute("lang", language);
                await expect(html(page)).toHaveAttribute("dir", language === "ar" ? "rtl" : "ltr");

                const productTitle = path.includes("product-details") ? ["title"] : [];

                expect(await findOtherWords(page, language, [...PRODUCT_DATA, ...productTitle])).toEqual([]);

                const extraWidth = await page.evaluate(function () {
                    return document.documentElement.scrollWidth - document.documentElement.clientWidth;
                });

                expect(extraWidth, "the page is wider than the screen").toBeLessThanOrEqual(0);
            });
        }
    });
}


/* ==================== The Dashboard ==================== */

// Like PRODUCT_DATA, in the dashboard
const DASHBOARD_DATA = [
    ".category-card h3", "#products-body td:nth-child(-n+3)", "#products-body button", "#categories-body td:nth-child(2)", "#categories-body .actions > *", "#top-category",
    "#product-category option", "#color-names", "#offers-body td:nth-child(-n+2) *", "#offers-body button",
    "#top-products-list img", "#top-products-list h4", "#report-top-products h4",
    "#admin-modal .details-list:not(:last-of-type) li > span"
];

for (const [language, locale] of [["ar", "ar-JO"], ["en", "en-US"]]) {

    test(`the dashboard has only one language in ${locale}`, async function ({ browser }) {

        const context = await browser.newContext({ locale });
        const page = await context.newPage();

        await createCustomerWithOrder(page);
        await openDashboard(page, "dashboard.html");

        if (process.env.WITH_SERVER) {
            expect((await page.request.put("/api/account/language", { data: { language } })).ok()).toBe(true);
        }

        const expectOneLanguage = async function (place) {
            expect(await findOtherWords(page, language, DASHBOARD_DATA), place).toEqual([]);
        };

        for (const file of globSync("dashboard/*.html")) {

            await page.goto("/" + file.replaceAll("\\", "/"));
            await expect(html(page)).toHaveAttribute("lang", language);
            await expectOneLanguage(file);

            const extraWidth = await page.evaluate(function () {
                return document.documentElement.scrollWidth - document.documentElement.clientWidth;
            });

            expect(extraWidth, file + " is wider than the screen").toBeLessThanOrEqual(0);
        }


        /* The Windows */

        const windows = {
            "orders.html": ["#orders-body .view-btn", "#orders-body .edit-btn"],
            "customers.html": ["#customers-body .view-btn"],
            "dashboard.html": ["#messages-btn"],
            "offers.html": ["#coupons-body .view-btn", "#coupons-body .delete-btn"]
        };

        for (const [file, buttons] of Object.entries(windows)) {
            await page.goto("/dashboard/" + file);

            for (const button of buttons) {
                await page.locator(button).first().click();
                await expect(page.locator("#admin-modal")).toBeVisible();
                await expectOneLanguage(`${file} ${button}`);
                await page.keyboard.press("Escape");
            }
        }

        await context.close();
    });
}

test("the admin chooses the language from the menu", async function ({ page }) {

    await openDashboard(page, "products.html");

    // The menu is closed on a phone
    const menuButton = page.locator(".sidebar-toggle");

    if (await menuButton.isVisible()) {
        await menuButton.click();
    }

    await page.locator(".sidebar .language-button").click();
    await expect(page.locator(".dashboard-header h1")).toHaveText("المنتجات");

    await page.goto("/dashboard/orders.html");
    await expect(html(page)).toHaveAttribute("dir", "rtl");
});


/* ==================== Numbers ==================== */

test.describe("Arabic numbers, prices, and plurals", function () {

    test.use({ locale: "ar-JO" });

    test("have the right form", async function ({ page }) {

        await page.goto("/index.html");
        await expect(page.locator(".product-card .price").first()).toHaveText("1,274.84 د.أ");

        const forms = await page.evaluate(function () {
            return [1, 2, 3, 11, 100].map(count => window.t("product.reviewsCount", { count }));
        });

        expect(forms).toEqual(["تقييم واحد", "تقييمان", "3 تقييمات", "11 تقييمًا", "100 تقييم"]);
    });
});


for (const locale of ["ar-JO", "en-US"]) {

    test.describe(`on a small phone in ${locale}`, function () {

        test.use({ locale, viewport: { width: 320, height: 600 } });

        test("every icon of the navbar is on the screen", async function ({ page }) {

            await page.goto("/index.html");

            const navbar = page.locator(".navbar");

            for (const icon of [".language-button", ".search-toggle", ".cart-icon", ".account-link", ".menu-toggle"]) {
                await expect(navbar.locator(icon)).toBeInViewport({ ratio: 1 });
            }

            // Nothing is on top of the logo
            const boxes = await navbar.evaluate(element => [".logo img", ".nav-icons"]
                .map(name => element.querySelector(name).getBoundingClientRect())
                .map(({ left, right }) => ({ left, right })));

            boxes.sort((a, b) => a.left - b.left);
            expect(boxes[0].right).toBeLessThanOrEqual(boxes[1].left);
        });
    });
}


/* ==================== A Customer in Arabic ==================== */

test.describe("a customer with an Arabic browser", function () {

    test.use({ locale: "ar-JO" });

    test("finds only Arabic from the cart to the order", async function ({ page }) {

        const expectOnlyArabic = async () => expect(await findOtherWords(page, "ar", PRODUCT_DATA)).toEqual([]);

        await page.goto("/pages/register.html");
        await registerAndLogIn(page);
        await addToCart(page, "iphone-17-pro-max");
        await expectOnlyArabic();

        await page.locator("#coupon-code").fill("FAYNEX10");
        await page.locator("#apply-coupon").click();
        await expect(page.locator("#coupon-message")).toHaveText("تم تطبيق الكوبون! وفرت 10%.");

        await page.goto("/pages/checkout.html");
        await expectOnlyArabic();
        await placeOrder(page);
        await expectOnlyArabic();


        /* The Order Is Saved in English */

        await page.goto("/pages/profile.html#orders");
        await page.getByRole("button", { name: "عرض التفاصيل" }).click();

        const details = page.locator("#order-modal-body");

        await expect(details).toContainText("الدفع عند الاستلام");
        await expect(details).toContainText("Street 1، عمّان، الأردن");
        await expectOnlyArabic();

        expect(await page.evaluate(() => window.getAllOrders()[0])).toMatchObject({
            paymentMethod: "Cash on Delivery", status: "Pending", shippingAddress: { governorate: "Amman" }
        });


        /* Messages */

        await page.locator(".order-modal-done").click();
        await page.locator(".cancel-order-btn").click();
        await page.locator(".confirm-cancel-btn").click();
        await expect(page.locator(".faynex-notification")).toContainText("تم إلغاء الطلب رقم FYN-1.");

        await page.goto("/pages/login.html");
        await page.evaluate(() => window.logoutUser());
        await page.reload();
        await page.locator("#login-email").fill(customer.email);
        await page.locator("#login-password").fill("wrong-password");
        await page.locator("#login-form button[type=submit]").click();
        await expect(page.locator(".faynex-notification")).toContainText("البريد الإلكتروني أو كلمة المرور غير صحيحة.");
    });
});


/* ==================== The Fields ==================== */

test.describe("a browser and a page with different languages", function () {

    test.use({ locale: "en-US" });

    test("the messages of the fields are in the language of the page", async function ({ page }) {

        await page.goto("/pages/login.html");
        await page.locator(".language-button").first().click();
        await expect(html(page)).toHaveAttribute("lang", "ar");

        const email = page.locator("#login-email");
        const getMessage = () => email.evaluate(field => field.validationMessage);
        const submit = () => page.locator("#login-form button[type=submit]").click();

        await submit();
        expect(await getMessage()).toBe("يرجى تعبئة هذا الحقل.");

        await email.fill("ahmad");
        await submit();
        expect(await getMessage()).toBe("يرجى إدخال بريد إلكتروني صحيح.");

        // The old message does not stop a correct value
        await email.fill(customer.email);
        expect(await getMessage()).toBe("");
    });
});


/* ==================== The Button ==================== */

test("the button changes the language of a guest, and it stays", async function ({ page }) {

    await page.goto("/pages/register.html?checkout=true");
    await page.locator(".language-button").click();
    await expect(html(page)).toHaveAttribute("dir", "rtl");
    await expect(page).toHaveURL(/checkout=true/);

    // After the browser closes, the cookie is gone
    await page.context().clearCookies();
    await page.goto("/index.html");
    await expect(html(page)).toHaveAttribute("lang", "ar");

    await page.locator(".language-button").click();
    await expect(html(page)).toHaveAttribute("lang", "en");
});


/* ==================== The Main Language of an Account ==================== */

test("an account opens in its main language", async function ({ page }) {

    // Chosen in the Register form, in an English browser
    await page.goto("/pages/register.html");
    await expect(page.locator("#register-language")).toHaveValue("en");
    await page.locator("#register-language").selectOption("ar");
    await registerAndLogIn(page);
    await expect(html(page)).toHaveAttribute("lang", "ar");


    /* The Button Is Only for This Visit */

    await page.locator(".language-button").click();
    await expect(html(page)).toHaveAttribute("lang", "en");
    await page.goto("/pages/profile.html#settings");
    await expect(html(page)).toHaveAttribute("lang", "en");
    await expect(page.locator("#language-form select")).toHaveValue("ar");

    await page.context().clearCookies({ name: "faynexLanguage" });
    await page.goto("/index.html");
    await expect(html(page)).toHaveAttribute("lang", "ar");


    /* Change It in the Profile */

    await page.goto("/pages/profile.html#settings");
    await page.locator("#language-form select").selectOption("en");
    await page.locator("#language-form button").click();
    await expect(html(page)).toHaveAttribute("lang", "en");


    /* A Guest Language Does Not Change the Account */

    await page.evaluate(() => window.logoutUser());
    await page.goto("/pages/login.html");
    await page.evaluate(() => window.setMainLanguage("ar"));
    await page.reload();
    await page.locator("#login-email").fill(customer.email);
    await page.locator("#login-password").fill(customer.password);
    await page.locator("#login-form button[type=submit]").click();
    await expect(page).toHaveURL(/index\.html/);
    await expect(html(page)).toHaveAttribute("lang", "en");
});
