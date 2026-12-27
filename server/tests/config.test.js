import { spawn } from "node:child_process";
import { once } from "node:events";
import path from "node:path";
import { expect, test } from "vitest";

const configFile = path.resolve(import.meta.dirname, "../src/config.js");

const live = {
    NODE_ENV: "production",
    DATABASE_URL: "postgresql://a:b@localhost/faynex",
    ADMIN_EMAIL: "admin@example.com",
    ADMIN_PASSWORD: "my-own-long-password"
};

// The server reads the variables at the start, so each try needs a new process
async function starts(changes) {

    const [exitCode] = await once(spawn(process.execPath, [configFile], { env: { ...live, ...changes } }), "exit");

    return exitCode === 0;
}


test("the live site starts with correct variables only", async function () {

    const results = await Promise.all([
        starts({}),
        // Deleted or empty after the first start
        starts({ ADMIN_EMAIL: "", ADMIN_PASSWORD: "" }),

        starts({ DATABASE_URL: "" }),
        starts({ ADMIN_PASSWORD: "" }),
        starts({ ADMIN_PASSWORD: "short" }),
        // The example password from .env.example
        starts({ ADMIN_PASSWORD: "admin-password" }),

        // The emails are optional, but they need both values
        starts({ BREVO_API_KEY: "key", EMAIL_FROM: "store@example.com" }),
        starts({ BREVO_API_KEY: "key" }),
        starts({ WEBSITE_URL: "not an address" })
    ]);

    expect(results).toEqual([true, true, false, false, false, false, true, false, false]);
}, 20000);
