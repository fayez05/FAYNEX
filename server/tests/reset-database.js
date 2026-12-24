/* ==================================================
   RESET DATABASE
   Every test starts from the default data.
================================================== */

import { defaultCategories, defaultProducts } from "../prisma/default-data.js";
import { db } from "../src/db.js";

export async function resetDatabase() {

    // This deletes everything, so it only runs on a test database
    const [{ name }] = await db.$queryRaw`SELECT current_database() AS name`;

    if (!name.endsWith("_test")) {
        throw new Error(`"${name}" is not a test database.`);
    }

    await db.$executeRaw`TRUNCATE "Category", "Order", "User", "AuditLog", "Image", "StoreSettings", "ContactMessage", "Subscriber" RESTART IDENTITY CASCADE`;
    await db.category.createMany({ data: defaultCategories });
    await db.product.createMany({ data: defaultProducts });
}
