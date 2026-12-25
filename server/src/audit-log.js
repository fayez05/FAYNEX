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

export async function getAuditLog() {

    const logs = await db.auditLog.findMany({
        include: { admin: { select: { email: true } } },
        orderBy: { id: "desc" },
        take: 200
    });

    return logs.map(function ({ id, admin, action, target, changes, createdAt }) {
        return { id, admin: admin.email, action, target, changes, date: createdAt };
    });
}
