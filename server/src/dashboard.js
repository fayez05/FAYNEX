/* ==================================================
   DASHBOARD DATA
   Everything the dashboard pages show. Admin only.
================================================== */

import { getMessages, getSubscribers } from "./contact.js";
import { getCoupons } from "./coupons.js";
import { getAllOrders } from "./orders.js";
import { getAllBalances } from "./points.js";
import { getAdminProducts } from "./products.js";
import { getCustomers } from "./users.js";

export async function getDashboardData() {

    const [products, orders, customers, balances, messages, subscribers, coupons] = await Promise.all([
        getAdminProducts(),
        getAllOrders(),
        getCustomers(),
        getAllBalances(),
        getMessages(),
        getSubscribers(),
        getCoupons()
    ]);

    const users = customers.map(user => ({ ...user, points: balances.get(user.id) ?? 0 }));

    return { products, orders, users, messages, subscribers, coupons };
}
