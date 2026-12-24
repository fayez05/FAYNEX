/* ==================================================
   CONFIG
   Reads the environment variables once, and stops the
   server at the start if one is missing or wrong.
================================================== */

import { z } from "zod";

const configSchema = z.object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    PORT: z.coerce.number().int().positive().default(3000),
    DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ })
});

const result = configSchema.safeParse(process.env);

if (!result.success) {
    console.error("Wrong environment variables:\n" + z.prettifyError(result.error));
    process.exit(1);
}

export const config = result.data;
export const isProduction = config.NODE_ENV === "production";
