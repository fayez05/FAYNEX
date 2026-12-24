/* Creates the tables of the test database, once before all tests */

import { execSync } from "node:child_process";

export default function setupDatabase({ config }) {
    execSync("npx prisma migrate deploy", {
        env: { ...process.env, DATABASE_URL: config.env.DATABASE_URL },
        stdio: "pipe"
    });
}
