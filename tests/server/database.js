/* Server tests: the shared setup, with a clean database before each test */

import { test as base, expect } from "../website.js";
import { db } from "../../server/src/db.js";
import { resetDatabase } from "../../server/tests/reset-database.js";

const test = base.extend({
    database: [async function ({}, use) {
        await resetDatabase();
        await use(db);
    }, { auto: true }]
});

export { test, expect, db };
