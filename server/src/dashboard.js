/* ==================================================
   DASHBOARD DATA
   Everything the dashboard pages show. Admin only.
================================================== */

import { getMessages, getSubscribers } from "./contact.js";
import { getAllOrders } from "./orders.js";
import { getProducts } from "./products.js";
import { getCustomers } from "./users.js";

export async function getDashboardData() {

    const [products, orders, users, messages, subscribers] = await Promise.all([
        getProducts({ includeHidden: true }),
        getAllOrders(),
        getCustomers(),
        getMessages(),
        getSubscribers()
    ]);

    return { products, orders, users, messages, subscribers };
}
