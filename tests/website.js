/* ==================================================
   SHARED TEST SETUP
   A test fails if a page has a JavaScript error
   or a missing file.
================================================== */

import { test as base, expect } from "@playwright/test";
import { startCoverage, saveCoverage } from "./coverage.js";

// Icons come from another website: the tests should not depend on it
export function skipIcons(browser) {
    return browser.route(/cdnjs\.cloudflare\.com/, function (route) {
        return route.fulfill({ contentType: "text/css", body: "" });
    });
}

// With the server, every test starts from the default data
const resetData = process.env.WITH_SERVER
    ? (await import("../server/tests/reset-database.js")).resetDatabase
    : function () {};

const test = base.extend({

    cleanData: [async function ({}, use) {
        await resetData();
        await use();
    }, { auto: true }],

    page: async function ({ page, baseURL }, use) {

        const problems = [];

        await skipIcons(page);

        page.on("pageerror", error => problems.push(`JavaScript error: ${error.message}`));

        page.on("console", function (message) {
            // Files that fail to load are checked below
            const isLoadError = message.text().startsWith("Failed to load resource");

            if (message.type() === "error" && !isLoadError) {
                problems.push(`Console error: ${message.text()}`);
            }
        });

        page.on("response", function (response) {
            // The API answers 4xx when it refuses wrong data
            const firstProblem = response.url().includes("/api/") ? 500 : 400;

            // The server always answers 404 with this page
            const isNotFoundPage = response.url().endsWith("/404.html");

            if (response.url().startsWith(baseURL) && response.status() >= firstProblem && !isNotFoundPage) {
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
