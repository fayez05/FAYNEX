import { defineConfig, devices } from "@playwright/test";

const WEBSITE_URL = "http://127.0.0.1:4173";

export default defineConfig({
    testDir: "tests",
    // These need the server: playwright.server.config.mjs
    testIgnore: "server/**",
    globalSetup: "./tests/coverage.js",
    fullyParallel: true,
    forbidOnly: Boolean(process.env.CI),
    reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",

    use: {
        baseURL: WEBSITE_URL,
        screenshot: "only-on-failure",
        trace: "retain-on-failure"
    },

    projects: [
        { name: "desktop", use: { ...devices["Desktop Chrome"] } },
        { name: "mobile", use: { ...devices["Pixel 7"] } }
    ],

    // Open the website the same way a visitor gets it
    webServer: {
        command: "npx http-server . -p 4173 -a 127.0.0.1 -c-1 --silent",
        url: WEBSITE_URL,
        reuseExistingServer: !process.env.CI
    }
});
