/* ==================================================
   SHARED TEST SETUP
   A test fails if a page has a JavaScript error
   or a missing file.
================================================== */

import { test as base, expect } from "@playwright/test";
import { startCoverage, saveCoverage } from "./coverage.js";

const test = base.extend({

    page: async function ({ page, baseURL }, use) {

        const problems = [];

        // Icons come from another website: the tests should not depend on it
        await page.route(/cdnjs\.cloudflare\.com/, function (route) {
            return route.fulfill({ contentType: "text/css", body: "" });
        });

        page.on("pageerror", error => problems.push(`JavaScript error: ${error.message}`));

        page.on("console", function (message) {
            if (message.type() === "error") {
                problems.push(`Console error: ${message.text()}`);
            }
        });

        page.on("response", function (response) {
            if (response.url().startsWith(baseURL) && response.status() >= 400) {
                problems.push(`Missing file: ${response.url()}`);
            }
        });

        const coverage = await startCoverage(page);

        await use(page);

        await saveCoverage(page, coverage);

        expect(problems).toEqual([]);
    }
});

export { test, expect };
