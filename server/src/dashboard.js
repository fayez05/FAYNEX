/* ==================================================
   DASHBOARD DATA
   Everything the dashboard pages show. Admin only.
================================================== */

import { getMessages, getSubscribers } from "./contact.js";
import { getCoupons } from "./coupons.js";
import { getAllOrders } from "./orders.js";
import { getAdminProducts } from "./products.js";
import { getCustomers } from "./users.js";

export async function getDashboardData() {

    const [products, orders, users, messages, subscribers, coupons] = await Promise.all([
        getAdminProducts(),
        getAllOrders(),
        getCustomers(),
        getMessages(),
        getSubscribers(),
        getCoupons()
    ]);

    return { products, orders, users, messages, subscribers, coupons };
}
