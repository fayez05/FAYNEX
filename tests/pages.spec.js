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
    });
}
