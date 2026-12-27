/* ==================================================
   SEED
   Fills an empty database with the default data.
   Running it again changes nothing that is already saved.
================================================== */

import { config } from "../src/config.js";
import { db } from "../src/db.js";
import { createFirstAdmin } from "../src/users.js";
import { defaultCategories, defaultProducts, defaultVariants } from "./default-data.js";

// Only the first time, so what the admin deleted does not come back
if (await db.category.count() === 0) {
    await db.category.createMany({ data: defaultCategories });
}

const categoryIds = (await db.category.findMany()).map(category => category.id);

if (await db.product.count() === 0) {

    const products = defaultProducts.filter(product => categoryIds.includes(product.categoryId));
    const productIds = products.map(product => product.id);

    await db.product.createMany({ data: products });
    await db.productVariant.createMany({
        data: defaultVariants.filter(variant => productIds.includes(variant.productId))
    });
}

// The first admin. After that, these variables are not used anymore.
if (config.ADMIN_EMAIL && await db.user.count({ where: { role: "Admin" } }) === 0) {
    await createFirstAdmin(config.ADMIN_EMAIL, config.ADMIN_PASSWORD);
    console.log("The admin account is ready.");
}

console.log(`The database has ${await db.product.count()} products.`);

await db.$disconnect();
