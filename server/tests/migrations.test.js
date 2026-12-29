import { expect, test } from "vitest";
import { db } from "../src/db.js";
import { getMigrationNames, hasAllMigrations } from "../src/migrations.js";

// Checks the database after a change, and then takes the change back
async function checkAfter(change) {

    let result;

    await db.$transaction(async function (transaction) {
        await change(transaction);
        result = await hasAllMigrations(transaction);
        throw new Error("Take it back");
    }).catch(function () {});

    return result;
}


test("the start updates the tables only when a change is missing", async function () {

    const last = getMigrationNames().at(-1);

    expect(await hasAllMigrations(db)).toBe(true);

    expect(await checkAfter(transaction =>
        transaction.$executeRaw`DELETE FROM _prisma_migrations WHERE migration_name = ${last}`)).toBe(false);

    // It started, but did not finish
    expect(await checkAfter(transaction =>
        transaction.$executeRaw`UPDATE _prisma_migrations SET finished_at = NULL WHERE migration_name = ${last}`)).toBe(false);

    // A new database
    expect(await checkAfter(transaction =>
        transaction.$executeRaw`DROP TABLE _prisma_migrations`)).toBe(false);

    expect(await hasAllMigrations(db)).toBe(true);
});
