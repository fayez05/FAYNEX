/* ==================================================
   START
   Prepares the database, then starts the server.
   The free plan starts the server again after every
   sleep, so the slow steps run only when needed.
================================================== */

import { execSync } from "node:child_process";
import { db } from "./db.js";
import { hasAllMigrations } from "./migrations.js";

if (!await hasAllMigrations(db)) {
    execSync("npm run db:migrate", { stdio: "inherit" });
}

await import("../prisma/seed.js");
await import("./index.js");
