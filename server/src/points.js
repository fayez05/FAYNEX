/* ==================================================
   POINTS
   Customers collect points from their orders, and use
   them as a discount. js/points.js has the same rules
   for the pages.
================================================== */

import { z } from "zod";
import { getChanges, saveToAuditLog } from "./audit-log.js";
import { db } from "./db.js";
import { ApiError } from "./errors.js";
import { toCents } from "./prices.js";

// Points are used in hundreds: 100, 200, 300, ...
export const POINTS_STEP = 100;


/* ==================== Settings ==================== */

const FIRST_SETTINGS = { isActive: true, pointsPerDinar: 1, pointsForDinar: 100 };

const perDinarError = "errors.wrongPointsPerDinar";
const forDinarError = "errors.wrongPointsForDinar";

export const pointsSettingsSchema = z.object({
    isActive: z.boolean(),
    pointsPerDinar: z.int(perDinarError).min(1, perDinarError).max(100, perDinarError),
    pointsForDinar: z.int(forDinarError).min(10, forDinarError).max(10000, forDinarError)
});

export async function getPointsSettings(transaction = db) {
    return await transaction.pointsSettings.findFirst({ omit: { id: true } }) ?? FIRST_SETTINGS;
}

export async function savePointsSettings(adminId, settings) {
    await db.$transaction(async function (transaction) {

        const changes = getChanges(await getPointsSettings(transaction), settings);

        await transaction.pointsSettings.upsert({ where: { id: 1 }, create: settings, update: settings });
        await saveToAuditLog(transaction, adminId, "points.settings", "points", changes);
    });

    return settings;
}


/* ==================== Rules ==================== */

// 300 points -> 3 (JOD)
export function getPointsValue(points, { pointsForDinar }) {
    return Math.floor(points * 100 / pointsForDinar) / 100;
}

// Points pay for half of the order at most.
// price: after the coupon
export function getMostPoints(balance, price, { isActive, pointsForDinar }) {

    if (!isActive) {
        return 0;
    }

    const pointsForHalf = toCents(price) * pointsForDinar / 200;

    return Math.max(0, Math.floor(Math.min(balance, pointsForHalf) / POINTS_STEP) * POINTS_STEP);
}

// Parts of a dinar are not counted
export function getEarnedPoints(total, { isActive, pointsPerDinar }) {
    return isActive ? Math.floor(total) * pointsPerDinar : 0;
}


/* ==================== Balance ==================== */

export async function getPointsBalance(userId, transaction = db) {

    const { _sum } = await transaction.pointsChange.aggregate({ where: { userId }, _sum: { amount: true } });

    return _sum.amount ?? 0;
}

// The balance of every customer who has points, for the dashboard
export async function getBalances(userIds) {

    const balances = await db.pointsChange.groupBy({
        by: ["userId"], where: { userId: { in: userIds } }, _sum: { amount: true }
    });

    return new Map(balances.map(({ userId, _sum }) => [userId, _sum.amount]));
}

// The balance and the newest changes, for the Profile page
export async function getUserPoints(userId) {

    const [balance, changes] = await Promise.all([
        getPointsBalance(userId),
        db.pointsChange.findMany({ where: { userId }, orderBy: { id: "desc" }, take: 50 })
    ]);

    return {
        balance,
        changes: changes.map(function ({ amount, type, orderId, reason, createdAt }) {
            return { amount, type, orderNumber: orderId && `FYN-${orderId}`, reason, date: createdAt };
        })
    };
}


/* ==================== Orders ==================== */

async function saveOrderChange(transaction, { id, userId }, type, amount) {

    // An order without points, or of a deleted account
    if (amount !== 0 && userId) {
        await transaction.pointsChange.create({ data: { userId, orderId: id, type, amount } });
    }
}

export function useOrderPoints(transaction, order) {
    return saveOrderChange(transaction, order, "Used", -order.pointsUsed);
}

// The balance can go below zero here, when the customer already used the points.
// The next orders fill it again.
export async function changeOrderPoints(transaction, order, newStatus) {

    const { status: oldStatus, pointsUsed, pointsEarned } = order;

    if (oldStatus !== "Cancelled" && newStatus === "Cancelled") {
        await saveOrderChange(transaction, order, "Returned", pointsUsed);
    }

    if (oldStatus === "Cancelled" && newStatus !== "Cancelled") {
        await useOrderPoints(transaction, order);
    }

    if (oldStatus !== "Delivered" && newStatus === "Delivered") {
        await saveOrderChange(transaction, order, "Earned", pointsEarned);
    }

    if (oldStatus === "Delivered" && newStatus !== "Delivered") {
        await saveOrderChange(transaction, order, "TakenBack", -pointsEarned);
    }
}


/* ==================== Changes by the Admin ==================== */

const amountError = "errors.wrongPointsAmount";

export const pointsChangeSchema = z.object({
    // Below zero to remove points
    amount: z.int(amountError).min(-100000, amountError).max(100000, amountError)
        .refine(amount => amount !== 0, amountError),
    reason: z.string("errors.reasonRequired").trim().min(1, "errors.reasonRequired").max(200, "errors.textTooLong")
});

// Returns the new balance
export function changeCustomerPoints(adminId, userId, { amount, reason }) {
    return db.$transaction(async function (transaction) {

        // An order that uses points at the same moment waits
        const customers = await transaction.$queryRaw`
            SELECT 1 FROM "User" WHERE "id" = ${userId} AND "role" = 'Customer' FOR UPDATE`;

        if (customers.length === 0) {
            throw new ApiError(404, "NOT_FOUND", "errors.customerNotFound");
        }

        const oldBalance = await getPointsBalance(userId, transaction);
        const balance = oldBalance + amount;

        await transaction.pointsChange.create({ data: { userId, type: "Admin", amount, reason } });
        await saveToAuditLog(transaction, adminId, "points.change", userId, {
            points: { from: oldBalance, to: balance },
            reason: { from: null, to: reason }
        });

        return balance;
    });
}
