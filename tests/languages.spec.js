import { globSync, readFileSync } from "node:fs";
import { test, expect } from "./website.js";
import { customer, registerAndLogIn } from "./customer.js";
import { findOtherWords, texts } from "./texts.js";

const html = page => page.locator("html");

// The pages that have a translation
const TRANSLATED_PAGES = ["/index.html", "/pages/register.html"];

// Written by the admin
const PRODUCT_DATA = [".product-card h3", ".product-card img", ".category-card"];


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
    expect(names.filter(name => !code.includes(`"${name}"`))).toEqual([]);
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

                expect(await findOtherWords(page, language, PRODUCT_DATA)).toEqual([]);

                const extraWidth = await page.evaluate(function () {
                    return document.documentElement.scrollWidth - document.documentElement.clientWidth;
                });

                expect(extraWidth, "the page is wider than the screen").toBeLessThanOrEqual(0);
            });
        }
    });
}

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
