/* ==================================================
   AUDIT LOG
   Who changed what in the dashboard, and when.
================================================== */

import { db } from "./db.js";

// Only the fields that are different: { price: { from: 1099, to: 999 } }
export function getChanges(before, after) {

    const names = Object.keys(after).filter(function (name) {
        return JSON.stringify(before[name]) !== JSON.stringify(after[name]);
    });

    return Object.fromEntries(names.map(function (name) {
        return [name, { from: before[name] ?? null, to: after[name] }];
    }));
}

// Uses the transaction of the change, so both are saved or none
export async function saveToAuditLog(transaction, adminId, action, target, changes = {}) {
    await transaction.auditLog.create({ data: { adminId, action, target, changes } });
}

const PAGE_SIZE = 20;

export async function getAuditLog({ page }) {

    const [logs, total] = await Promise.all([
        db.auditLog.findMany({
            include: { admin: { select: { email: true } } },
            orderBy: { id: "desc" },
            skip: (page - 1) * PAGE_SIZE,
            take: PAGE_SIZE
        }),
        db.auditLog.count()
    ]);

    // A customer is saved with the id, and the admin knows only the name
    const customers = await db.user.findMany({
        where: { id: { in: logs.filter(log => log.action === "points.change").map(log => log.target) } },
        select: { id: true, firstName: true, lastName: true }
    });

    const names = new Map(customers.map(({ id, firstName, lastName }) => [id, `${firstName} ${lastName}`]));

    return {
        logs: logs.map(function ({ id, admin, action, target, changes, createdAt }) {
            return { id, admin: admin.email, action, target, targetName: names.get(target), changes, date: createdAt };
        }),
        total
    };
}
