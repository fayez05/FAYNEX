/* Server tests: the shared setup, with a clean database before each test */

import { test as base, expect, skipIcons } from "../website.js";
import { db } from "../../server/src/db.js";
import { resetDatabase } from "../../server/tests/reset-database.js";

const test = base.extend({
    database: [async function ({}, use) {
        await resetDatabase();
        await use(db);
    }, { auto: true }]
});

// A second browser with its own login, like another device
export async function openNewDevice(browser) {

    const device = await browser.newContext();

    await skipIcons(device);

    return device.newPage();
}

export { test, expect, db };
