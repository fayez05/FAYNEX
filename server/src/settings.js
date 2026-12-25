/* ==================================================
   STORE SETTINGS
================================================== */

import { z } from "zod";
import { getChanges, saveToAuditLog } from "./audit-log.js";
import { db } from "./db.js";
import { emailRule } from "./users.js";

const requiredText = z.string("Please fill in all required fields.").trim()
    .min(1, "Please fill in all required fields.").max(200);

export const settingsSchema = z.object({
    storeName: requiredText,
    storeEmail: emailRule,
    storePhone: requiredText,
    storeAddress: requiredText,
    storeWebsite: z.string().trim().max(200).default("")
});

// Empty until the admin saves them. The website has the default values.
export async function getSettings() {
    return await db.storeSettings.findFirst({ omit: { id: true } }) ?? {};
}

export async function saveSettings(adminId, settings) {

    const changes = getChanges(await getSettings(), settings);

    await db.$transaction(async function (transaction) {
        await transaction.storeSettings.upsert({
            where: { id: 1 },
            create: settings,
            update: settings
        });
        await saveToAuditLog(transaction, adminId, "settings.update", "store", changes);
    });

    return settings;
}
