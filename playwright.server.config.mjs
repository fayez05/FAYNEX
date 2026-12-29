/* ==================================================
   Tests of the website with the server and a database.
   playwright.config.mjs tests it without the server.
================================================== */

import { defineConfig, devices } from "@playwright/test";

const WEBSITE_URL = "http://127.0.0.1:4174";

// Takes the place of PayTabs (tests/server/fake-paytabs.js). "localhost" is
// another website for the browser, like the real one.
process.env.FAKE_PAYTABS_URL ??= "http://localhost:4175";

// The tests also use the database, to reset it (tests/website.js)
process.env.WITH_SERVER = "true";
process.env.NODE_ENV = "test";
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL
    ?? "postgresql://faynex:faynex@127.0.0.1:5434/faynex_test";

export default defineConfig({
    testDir: "tests",
    // The shopping and dashboard tests must pass with the server too
    testMatch: ["server/*.spec.js", "shopping.spec.js", "dashboard.spec.js", "languages.spec.js", "points.spec.js"],
    // Its own folder, so both test runs can work at the same time
    outputDir: "test-results-server",
    // The tests share one database, so they run one after another
    workers: 1,
    forbidOnly: Boolean(process.env.CI),
    reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",

    use: {
        ...devices["Desktop Chrome"],
        baseURL: WEBSITE_URL,
        screenshot: "only-on-failure",
        trace: "retain-on-failure"
    },

    webServer: {
        command: "npm start",
        cwd: "server",
        url: `${WEBSITE_URL}/api/health`,
        // The tests answer in the place of Gemini and PayTabs, so the keys are never used
        env: {
            PORT: "4174",
            WEBSITE_URL,
            GEMINI_API_KEY: "test-key",
            PAYTABS_PROFILE_ID: "12345",
            PAYTABS_SERVER_KEY: "test-key",
            PAYTABS_URL: process.env.FAKE_PAYTABS_URL
        },
        reuseExistingServer: false
    }
});
