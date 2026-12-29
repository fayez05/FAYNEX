import { defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        globalSetup: "./tests/setup-database.js",
        setupFiles: "./tests/outside-services.js",
        env: {
            NODE_ENV: "test",
            DATABASE_URL: process.env.TEST_DATABASE_URL
                ?? "postgresql://faynex:faynex@127.0.0.1:5434/faynex_test",
            BREVO_API_KEY: "test-key",
            EMAIL_FROM: "store@example.com",
            GEMINI_API_KEY: "test-gemini-key",
            PAYTABS_PROFILE_ID: "12345",
            PAYTABS_SERVER_KEY: "test-server-key",
            WEBSITE_URL: "http://localhost:3000/"
        },
        // The tests share one database
        fileParallelism: false,
        coverage: {
            include: ["src/**"],
            // Only start the server, the browser tests run them
            exclude: ["src/index.js", "src/start.js"],
            thresholds: { lines: 70 }
        }
    }
});
