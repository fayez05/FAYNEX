/* ==================================================
   DATABASE CONNECTION
================================================== */

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { config } from "./config.js";

export const db = new PrismaClient({
    adapter: new PrismaPg({ connectionString: config.DATABASE_URL }),
    // In milliseconds. Many orders at the same moment wait for each other,
    // and the default of 2 seconds refused some of them.
    transactionOptions: { maxWait: 15000, timeout: 15000 }
});
