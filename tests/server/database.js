/* Server tests: the shared setup, with the database */

import { test as base, expect, skipIcons } from "../website.js";
import { db } from "../../server/src/db.js";

const test = base.extend({
    database: async function ({}, use) {
        await use(db);
    }
});

// A second browser with its own login, like another device
export async function openNewDevice(browser) {

    const device = await browser.newContext();

    await skipIcons(device);

    return device.newPage();
}

export { test, expect, db };
