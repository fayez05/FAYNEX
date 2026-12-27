import { globSync, readFileSync } from "node:fs";
import { test, expect } from "./website.js";
import {
    addToCart, createCustomerWithOrder, customer, openDashboard, placeOrder, registerAndLogIn
} from "./customer.js";
import { findOtherWords, texts } from "./texts.js";

const html = page => page.locator("html");

// The pages that have a translation
const TRANSLATED_PAGES = ["/index.html", "/404.html", ...globSync("pages/*.html").map(path => "/" + path.replaceAll("\\", "/"))];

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

                expect(await findOtherWords(page, language)).toEqual([]);

                const extraWidth = await page.evaluate(function () {
                    return document.documentElement.scrollWidth - document.documentElement.clientWidth;
                });

                expect(extraWidth, "the page is wider than the screen").toBeLessThanOrEqual(0);
            });
        }
    });
}


/* ==================== The Dashboard ==================== */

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
            expect(await findOtherWords(page, language), place).toEqual([]);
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
            "categories.html": ["#add-category-btn", "#categories-body .edit-btn"],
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


/* ==================== Products ==================== */

test("every known word has its own Arabic", function () {

    // The product form finds the English of an Arabic word
    const words = Object.entries(texts.ar).filter(([name]) => /^(word|unit)\./.test(name)).map(([, word]) => word);

    expect(new Set(words).size).toBe(words.length);
});

test("the assistant has only one language", async function ({ page }) {

    await page.goto("/index.html");

    for (const language of ["en", "ar"]) {
        await expect(html(page)).toHaveAttribute("lang", language);
        await page.locator(".assistant-button").click();
        // With the server, the chat is first
        const readyQuestions = page.locator("button.assistant-choice");

        if (process.env.WITH_SERVER) {
            expect(await findOtherWords(page, language)).toEqual([]);
            await readyQuestions.click();
        }

        await page.locator(".assistant-questions [type=submit]").click();
        await expect(page.locator(".assistant-products a").first()).toBeVisible();
        expect(await findOtherWords(page, language)).toEqual([]);
        await page.locator(".assistant-close").click();
        await page.locator(".language-button").first().click();
    }
});

test("a product is found with its English and Arabic name", async function ({ page }) {

    await page.goto("/pages/shop.html");

    const names = page.locator(".product-card:visible h3");
    const search = page.locator("#product-search");

    await expect(names).toHaveCount(8);

    for (const [text, name] of [
        ["iphone 17 pro max", "iPhone 17 Pro Max"], ["ايفون 17 برو ماكس", "iPhone 17 Pro Max"], ["ساعه ابل الترا", "Apple Watch Ultra"]
    ]) {
        await search.fill(text);
        await expect(names).toHaveText([name]);
    }

    await page.locator(".language-button").first().click();
    await expect(html(page)).toHaveAttribute("lang", "ar");

    for (const text of ["iphone 17 pro max", "آيفون 17 برو ماكس"]) {
        await search.fill(text);
        await expect(names).toHaveText(["آيفون 17 برو ماكس"]);
    }
});

test("the admin adds a product from the Arabic page", async function ({ page }) {

    await openDashboard(page, "add-product.html");
    await page.context().addCookies([{ name: "faynexLanguage", value: "ar", url: page.url() }]);
    await page.reload();
    await expect(html(page)).toHaveAttribute("lang", "ar");

    await page.locator("#product-name").fill("Test Phone");
    await page.locator("#product-name-ar").fill("هاتف تجريبي");
    await page.locator("#product-category").selectOption("smartphones");
    await page.locator("#product-price").fill("200");
    await page.locator("#product-stock").fill("5");
    await page.locator("#product-description").fill("A phone.");
    await page.locator("#product-description-ar").fill("هاتف.");
    await page.locator("#product-image").setInputFiles("images/FAYNEX-logo.png");

    // The features must be the same
    await page.locator("#product-features").fill("Fast\nLight");
    await page.locator("#product-features-ar").fill("سريع");

    // The store knows black, but not the second one
    for (const color of ["أسود", "فيروزي"]) {
        await page.locator("#add-color-btn").click();
        await page.locator(".color-name").last().fill(color);
    }

    await expect(page.locator(".color-name-field .other-language").first()).toBeHidden();
    await page.locator(".option-values").fill("256 جيجابايت، 1 تيرابايت");
    await page.locator(".option-values").press("Tab");
    await expect(page.locator("#variants-body tr")).toHaveCount(4);

    for (const input of await page.locator("#variants-body input").all()) {
        await input.fill("300");
    }

    const save = page.locator("#product-form .save-btn");

    await save.click();
    await expect(page.locator(".faynex-notification")).toContainText('يرجى كتابة "فيروزي" باللغتين.');
    await page.getByLabel("بالإنجليزي: فيروزي").fill("Turquoise");
    await page.getByLabel("بالإنجليزي: فيروزي").press("Tab");

    for (const input of await page.locator("#variants-body input").all()) {
        await input.fill("300");
    }

    await save.click();
    await expect(page.getByText("يرجى كتابة نفس الميزات باللغتين")).toBeVisible();
    await page.locator("#product-features-ar").fill("سريع\nخفيف");

    // An English word on the Arabic page
    await page.locator(".specification-value").first().fill("Fast Chip");
    await page.getByLabel("بالعربي: Fast Chip").fill("شريحة سريعة");
    await save.click();
    await expect(page).toHaveURL(/products\.html/);

    const product = await page.evaluate(() => window.getStoreProducts().find(({ name }) => name === "Test Phone"));

    expect(product.colors.map(color => color.name)).toEqual(["Black", "Turquoise"]);
    expect(product.variants.map(variant => variant.option)).toEqual(["256GB", "1TB", "256GB", "1TB"]);
    expect(product.features).toEqual(["Fast", "Light"]);
    expect(product.translations.ar).toMatchObject({
        name: "هاتف تجريبي", features: ["سريع", "خفيف"],
        words: { "Fast Chip": "شريحة سريعة", Black: "أسود", Turquoise: "فيروزي", Storage: "سعة التخزين", "1TB": "1 تيرابايت" }
    });

    // Opening and saving it again changes nothing
    await page.goto("/dashboard/add-product.html?id=" + product.id);
    await expect(page.locator(".color-name").last()).toHaveValue("فيروزي");
    await save.click();
    await expect(page).toHaveURL(/products\.html/);

    const { variants, translations } = await page.evaluate(id => window.getStoreProducts().find(item => item.id === id), product.id);

    expect(translations).toEqual(product.translations);
    expect(variants.map(variant => variant.color)).toEqual(product.variants.map(variant => variant.color));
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

        const expectOnlyArabic = async () => expect(await findOtherWords(page, "ar")).toEqual([]);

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
