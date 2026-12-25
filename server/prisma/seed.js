/* ==================================================
   SEED
   Fills an empty database with the default data.
   Running it again changes nothing that is already saved.
================================================== */

import { db } from "../src/db.js";
import { defaultCategories, defaultProducts } from "./default-data.js";

await db.category.createMany({ data: defaultCategories, skipDuplicates: true });

// Only the first time, so a product the admin deleted does not come back
if (await db.product.count() === 0) {
    await db.product.createMany({ data: defaultProducts });
}

console.log(`The database has ${await db.product.count()} products.`);

await db.$disconnect();
