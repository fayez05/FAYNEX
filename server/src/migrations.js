/* ==================================================
   MIGRATIONS
   Checks if the database has all the table changes.
   One small question is much faster than Prisma's
   command, which took most of the start.
================================================== */

import { readdirSync } from "node:fs";
import path from "node:path";

const MIGRATIONS_FOLDER = path.resolve(import.meta.dirname, "../prisma/migrations");

export function getMigrationNames() {
    return readdirSync(MIGRATIONS_FOLDER, { withFileTypes: true })
        .filter(item => item.isDirectory())
        .map(folder => folder.name);
}

export async function hasAllMigrations(db) {

    try {
        const finished = await db.$queryRaw`
            SELECT migration_name AS name FROM _prisma_migrations
            WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL`;
        const finishedNames = finished.map(migration => migration.name);

        return getMigrationNames().every(name => finishedNames.includes(name));
    } catch {
        // A new database does not have this table. For any other problem,
        // Prisma's command shows the error and stops the start.
        return false;
    }
}
