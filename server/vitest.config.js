import { defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        globalSetup: "./tests/setup-database.js",
        env: {
            NODE_ENV: "test",
            DATABASE_URL: process.env.TEST_DATABASE_URL
                ?? "postgresql://faynex:faynex@127.0.0.1:5434/faynex_test"
        },
        // The tests share one database
        fileParallelism: false,
        coverage: {
            include: ["src/**"],
            // Only starts the server, the browser tests run it
            exclude: ["src/index.js"],
            thresholds: { lines: 70 }
        }
    }
});
