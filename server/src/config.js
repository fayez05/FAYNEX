/* ==================================================
   CONFIG
   Reads the environment variables once, and stops the
   server at the start if one is missing or wrong.
================================================== */

import { z } from "zod";

// The password in .env.example and compose.yaml, for your computer only
const EXAMPLE_PASSWORD = "admin-password";

const configSchema = z.object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    PORT: z.coerce.number().int().positive().default(3000),
    DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
    // How many proxies the host has between the visitor and the server
    TRUST_PROXY: z.coerce.number().int().min(0).default(0),
    // Only needed until the first admin account is created
    ADMIN_EMAIL: z.string().trim().toLowerCase().pipe(z.email()).optional(),
    ADMIN_PASSWORD: z.string().min(12).optional()
}).refine(function ({ ADMIN_EMAIL, ADMIN_PASSWORD }) {
    return Boolean(ADMIN_EMAIL) === Boolean(ADMIN_PASSWORD);
}, "ADMIN_EMAIL and ADMIN_PASSWORD must be set together.").refine(function ({ NODE_ENV, ADMIN_PASSWORD }) {
    return NODE_ENV !== "production" || ADMIN_PASSWORD !== EXAMPLE_PASSWORD;
}, "Choose your own ADMIN_PASSWORD for the live site.");

// An empty value is the same as a missing one
const variables = Object.fromEntries(
    Object.entries(process.env).filter(([, value]) => value !== "")
);

const result = configSchema.safeParse(variables);

if (!result.success) {
    console.error("Wrong environment variables:\n" + z.prettifyError(result.error));
    process.exit(1);
}

export const config = result.data;
export const isProduction = config.NODE_ENV === "production";
