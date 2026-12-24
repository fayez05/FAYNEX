/* ==================================================
   SEED
   Fills an empty database with the default data.
   Running it again changes nothing that is already saved.
================================================== */

import { config } from "../src/config.js";
import { db } from "../src/db.js";
import { createFirstAdmin } from "../src/users.js";
import { defaultCategories, defaultProducts } from "./default-data.js";

await db.category.createMany({ data: defaultCategories, skipDuplicates: true });

// Only the first time, so a product the admin deleted does not come back
if (await db.product.count() === 0) {
    await db.product.createMany({ data: defaultProducts });
}

// The first admin. After that, these variables are not used anymore.
if (config.ADMIN_EMAIL && await db.user.count({ where: { role: "Admin" } }) === 0) {
    await createFirstAdmin(config.ADMIN_EMAIL, config.ADMIN_PASSWORD);
    console.log("The admin account is ready.");
}

console.log(`The database has ${await db.product.count()} products.`);

await db.$disconnect();
