/* ==================================================
   Tests of the website with the server and a database.
   playwright.config.mjs tests it without the server.
================================================== */

import { defineConfig, devices } from "@playwright/test";

const WEBSITE_URL = "http://127.0.0.1:4174";

// The tests also use the database, to reset it
process.env.NODE_ENV = "test";
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL
    ?? "postgresql://faynex:faynex@127.0.0.1:5434/faynex_test";

export default defineConfig({
    testDir: "tests/server",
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
        command: "npm run db:migrate && npm start",
        cwd: "server",
        url: `${WEBSITE_URL}/api/health`,
        env: { PORT: "4174" },
        reuseExistingServer: false
    }
});
