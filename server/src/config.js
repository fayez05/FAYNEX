/* ==================================================
   CONFIG
   Reads the environment variables once, and stops the
   server at the start if one is missing or wrong.
================================================== */

import { z } from "zod";

// The password in .env.example and compose.yaml, for your computer only
const EXAMPLE_PASSWORD = "admin-password";

// Render sets its own address in RENDER_EXTERNAL_URL
const WEBSITE_URL = process.env.WEBSITE_URL || process.env.RENDER_EXTERNAL_URL
    || `http://localhost:${process.env.PORT || 3000}`;

const configSchema = z.object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    PORT: z.coerce.number().int().positive().default(3000),
    DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
    // How many proxies the host has between the visitor and the server
    TRUST_PROXY: z.coerce.number().int().min(0).default(0),
    // Only needed until the first admin account is created
    ADMIN_EMAIL: z.string().trim().toLowerCase().pipe(z.email()).optional(),
    ADMIN_PASSWORD: z.string().min(12).optional(),
    // The links inside the emails start with it
    WEBSITE_URL: z.url({ protocol: /^https?$/ }).transform(url => url.replace(/\/+$/, "")),
    // The store works without them, but it sends no emails
    BREVO_API_KEY: z.string().trim().optional(),
    EMAIL_FROM: z.string().trim().pipe(z.email()).optional(),
    // Without it, the assistant shows only its ready questions
    GEMINI_API_KEY: z.string().trim().optional(),
    GEMINI_MODEL: z.string().trim().regex(/^[\w.-]+$/).default("gemini-3.5-flash-lite"),
    // Without them, customers can only pay on delivery
    PAYTABS_PROFILE_ID: z.string().trim().regex(/^\d+$/).optional(),
    PAYTABS_SERVER_KEY: z.string().trim().optional(),
    // Every country has its own address
    PAYTABS_URL: z.url({ protocol: /^https?$/ }).default("https://secure-jordan.paytabs.com")
}).refine(function ({ ADMIN_EMAIL, ADMIN_PASSWORD }) {
    return Boolean(ADMIN_EMAIL) === Boolean(ADMIN_PASSWORD);
}, "ADMIN_EMAIL and ADMIN_PASSWORD must be set together.").refine(function ({ BREVO_API_KEY, EMAIL_FROM }) {
    return Boolean(BREVO_API_KEY) === Boolean(EMAIL_FROM);
}, "BREVO_API_KEY and EMAIL_FROM must be set together.").refine(function ({ PAYTABS_PROFILE_ID, PAYTABS_SERVER_KEY }) {
    return Boolean(PAYTABS_PROFILE_ID) === Boolean(PAYTABS_SERVER_KEY);
}, "PAYTABS_PROFILE_ID and PAYTABS_SERVER_KEY must be set together.").refine(function ({ NODE_ENV, ADMIN_PASSWORD }) {
    return NODE_ENV !== "production" || ADMIN_PASSWORD !== EXAMPLE_PASSWORD;
}, "Choose your own ADMIN_PASSWORD for the live site.");

// An empty value is the same as a missing one
const variables = Object.fromEntries(
    Object.entries({ ...process.env, WEBSITE_URL }).filter(([, value]) => value !== "")
);

const result = configSchema.safeParse(variables);

if (!result.success) {
    console.error("Wrong environment variables:\n" + z.prettifyError(result.error));
    process.exit(1);
}

export const config = result.data;
export const isProduction = config.NODE_ENV === "production";
