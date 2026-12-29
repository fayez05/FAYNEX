/* ==================================================
   DASHBOARD DATA
   What the dashboard pages show. Admin only.
   The orders and customers grow every day, so a page asks
   for a part of them, and the database counts the numbers.
================================================== */

import { Prisma } from "@prisma/client";
import { z } from "zod";
import { getMessages, getSubscribers } from "./contact.js";
import { getCoupons } from "./coupons.js";
import { db } from "./db.js";
import { formatAdminOrder, orderDetails } from "./orders.js";
import { getBalances } from "./points.js";
import { getAdminProducts } from "./products.js";
import { formatUser } from "./users.js";

// The tables of the dashboard show 8 rows
const PAGE_SIZE = 8;

const ORDER_STATUSES = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];

// The same rule as isSale() in js/admin.js: a cancelled order is not
// a sale, and a card order is one only after the payment
const IS_SALE = Prisma.sql`o."status" <> 'Cancelled' AND (o."payBefore" IS NULL OR o."paymentStatus" = 'Paid')`;

const moneyNumber = value => Math.round(Number(value ?? 0) * 100) / 100;


/* ==================== Data Rules ==================== */

const pageRule = z.coerce.number("errors.wrongRequest").int().min(1).max(1000000).default(1);
const searchRule = z.string().trim().max(200).default("");

export const ordersListSchema = z.object({
    search: searchRule,
    status: z.enum(ORDER_STATUSES).optional(),
    page: pageRule
});

export const customersListSchema = z.object({ search: searchRule, page: pageRule });

export const auditLogSchema = z.object({ page: pageRule });

const dateRule = z.iso.datetime("errors.wrongRequest");

// Only the browser knows when the month starts for the admin
export const numbersSchema = z.object({ monthStart: dateRule });

// The start of every bar of the chart, and the end of the last one
export const salesSchema = z.object({
    dates: z.string("errors.wrongRequest").max(1000)
        .transform(text => text.split(",")).pipe(z.array(dateRule).min(2).max(32))
});


/* ==================== With Every Page ==================== */

export async function getDashboardData() {

    const [products, messages, subscribers, coupons] = await Promise.all([
        getAdminProducts(),
        getMessages(),
        getSubscribers(),
        getCoupons()
    ]);

    return { products, messages, subscribers, coupons };
}


/* ==================== Lists ==================== */

// Every word must be in one of the fields
function getSearch(search, getFields) {
    return {
        AND: search.split(/\s+/).filter(Boolean).map(word => ({ OR: getFields(word) }))
    };
}

const has = word => ({ contains: word, mode: "insensitive" });

// "FYN-12", "#FYN-12", or only "12"
function getOrderSearch(search) {
    return getSearch(search, function (word) {

        const [, id] = /^#?(?:FYN-)?(\d{1,9})$/i.exec(word) ?? [];

        return [
            { firstName: has(word) }, { lastName: has(word) }, { email: has(word) },
            ...(id ? [{ id: Number(id) }] : [])
        ];
    });
}

export async function getOrdersList({ search, status, page }) {

    const where = { ...getOrderSearch(search), status };

    const [orders, total, groups] = await Promise.all([
        db.order.findMany({
            where, include: orderDetails, orderBy: { id: "desc" },
            skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE
        }),
        db.order.count({ where }),
        db.order.groupBy({ by: "status", _count: true })
    ]);

    const counts = Object.fromEntries(ORDER_STATUSES.map(function (name) {
        return [name, groups.find(group => group.status === name)?._count ?? 0];
    }));

    return { orders: orders.map(formatAdminOrder), total, counts };
}

export async function getCustomersList({ search, page }) {

    const where = {
        role: "Customer",
        ...getSearch(search, word => ["firstName", "lastName", "email", "phone"].map(name => ({ [name]: has(word) })))
    };

    const [users, total] = await Promise.all([
        db.user.findMany({
            where, include: { _count: { select: { orders: true } } },
            orderBy: [{ createdAt: "desc" }, { id: "asc" }],
            skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE
        }),
        db.user.count({ where })
    ]);

    const balances = await getBalances(users.map(user => user.id));

    const customers = users.map(function ({ _count, ...user }) {
        return { ...formatUser(user), ordersCount: _count.orders, points: balances.get(user.id) ?? 0 };
    });

    return { customers, total };
}


/* ==================== Numbers ==================== */

export async function getStoreNumbers({ monthStart }) {

    const [[orders], [customers]] = await Promise.all([
        db.$queryRaw`
            SELECT
                COUNT(*)::int AS "all",
                COUNT(*) FILTER (WHERE o."createdAt" >= ${monthStart}::timestamp)::int AS "month",
                SUM(o."total") FILTER (WHERE ${IS_SALE}) AS "revenue",
                SUM(o."total") FILTER (WHERE ${IS_SALE} AND o."createdAt" >= ${monthStart}::timestamp) AS "monthRevenue"
            FROM "Order" o`,
        db.$queryRaw`
            SELECT
                COUNT(*)::int AS "all",
                COUNT(*) FILTER (WHERE u."createdAt" >= ${monthStart}::timestamp)::int AS "month",
                COUNT(*) FILTER (WHERE EXISTS (SELECT 1 FROM "Order" o WHERE o."userId" = u."id"))::int AS "withOrders"
            FROM "User" u
            WHERE u."role" = 'Customer'`
    ]);

    return {
        orders: orders.all,
        ordersThisMonth: orders.month,
        revenue: moneyNumber(orders.revenue),
        revenueThisMonth: moneyNumber(orders.monthRevenue),
        customers: customers.all,
        customersThisMonth: customers.month,
        customersWithOrders: customers.withOrders,
        // Only the demo has orders of guests
        guests: 0
    };
}

// The sales of every part of the chart. The profit has only
// the orders that have a cost for all their products.
export async function getSales({ dates }) {

    const rows = await db.$queryRaw`
        SELECT
            WIDTH_BUCKET(o."createdAt", ${dates}::timestamp[]) AS "part",
            COUNT(*)::int AS "orders",
            SUM(o."total") AS "sales",
            SUM(o."tax") AS "tax",
            SUM(c."cost") FILTER (WHERE c."isKnown") AS "cost",
            SUM(o."total" - o."tax" - c."cost") FILTER (WHERE c."isKnown") AS "profit",
            COUNT(*) FILTER (WHERE NOT c."isKnown")::int AS "ordersWithoutCost"
        FROM "Order" o
        CROSS JOIN LATERAL (
            SELECT
                COALESCE(BOOL_AND(i."cost" IS NOT NULL), TRUE) AS "isKnown",
                COALESCE(SUM(i."cost" * i."quantity"), 0) AS "cost"
            FROM "OrderItem" i
            WHERE i."orderId" = o."id"
        ) c
        WHERE ${IS_SALE}
            AND o."createdAt" >= ${dates[0]}::timestamp
            AND o."createdAt" < ${dates.at(-1)}::timestamp
        GROUP BY 1`;

    return dates.slice(1).map(function (_, index) {

        const row = rows.find(({ part }) => part === index + 1);

        return {
            orders: row?.orders ?? 0,
            sales: moneyNumber(row?.sales),
            tax: moneyNumber(row?.tax),
            cost: moneyNumber(row?.cost),
            profit: moneyNumber(row?.profit),
            ordersWithoutCost: row?.ordersWithoutCost ?? 0
        };
    });
}

// How many pieces of every product were sold, the best first
export async function getProductSales() {

    const rows = await db.$queryRaw`
        SELECT
            i."name",
            (ARRAY_AGG(i."productId" ORDER BY i."id" DESC))[1] AS "id",
            (ARRAY_AGG(i."image" ORDER BY i."id" DESC))[1] AS "image",
            (ARRAY_AGG(i."translations" ORDER BY i."id" DESC))[1] AS "translations",
            SUM(i."quantity")::int AS "quantity",
            SUM(i."quantity" * i."price") AS "revenue"
        FROM "OrderItem" i
        JOIN "Order" o ON o."id" = i."orderId"
        WHERE ${IS_SALE}
        GROUP BY i."name"
        ORDER BY "quantity" DESC, i."name"`;

    return rows.map(row => ({ ...row, revenue: moneyNumber(row.revenue) }));
}
