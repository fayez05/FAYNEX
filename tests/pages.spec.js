import { readdirSync } from "node:fs";
import { test, expect } from "./website.js";

/* ==================== Every Page Opens ==================== */

const pages = [".", "pages", "dashboard"].flatMap(function (folder) {
    return readdirSync(folder)
        .filter(file => file.endsWith(".html"))
        .map(file => (folder === "." ? `/${file}` : `/${folder}/${file}`));
});

for (const pagePath of pages) {

    test(`${pagePath} opens`, async function ({ page }) {

        await page.goto(pagePath);

        await expect(page).toHaveTitle(/FAYNEX/);

        const extraWidth = await page.evaluate(function () {
            return document.documentElement.scrollWidth - document.documentElement.clientWidth;
        });

        expect(extraWidth, "the page is wider than the screen").toBeLessThanOrEqual(0);

        // For screen readers: one title, one main part, and a name for everything
        await expect(page.locator("h1")).toHaveCount(1);
        await expect(page.locator("main")).toHaveCount(1);

        const withoutName = await page.evaluate(function () {
            return [...document.querySelectorAll("button, a[href], input, select, textarea")]
                .filter(element => element.checkVisibility())
                .filter(function (element) {
                    const isField = element.matches("input, select, textarea");

                    return !element.ariaLabel && !element.labels?.length && !element.querySelector("img[alt]")
                        && (isField || !element.textContent.trim());
                })
                .map(element => element.outerHTML);
        });

        expect(withoutName).toEqual([]);
    });
}


/* ==================== Forgotten Password ==================== */

test("the demo says that it cannot send emails", async function ({ page }) {

    const message = page.getByText("The demo cannot send emails");

    await page.goto("/pages/login.html");
    await expect(page.getByText("Forgot password?")).toBeHidden();

    await page.goto("/pages/forgot-password.html");
    await page.locator("#forgot-email").fill("test@example.com");
    await page.getByRole("button", { name: "Send the Link" }).click();
    await expect(message).toBeVisible();

    await page.goto("/pages/reset-password.html");
    await page.locator("#new-password").fill("New-password-2");
    await page.locator("#confirm-new-password").fill("New-password-2");
    await page.getByRole("button", { name: "Save the Password" }).click();
    await expect(message).toBeVisible();

    await page.goto("/pages/confirm-email.html#token");
    await page.getByRole("button", { name: "Confirm My Email" }).click();
    await expect(message).toBeVisible();
});
