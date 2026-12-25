/* ==================================================
   CONTACT MESSAGES AND NEWSLETTER
================================================== */

import { z } from "zod";
import { db } from "./db.js";
import { ApiError } from "./errors.js";
import { emailRule } from "./users.js";


/* ==================== Data Rules ==================== */

const requiredText = maxLength => z.string("Please fill in all fields.").trim()
    .min(1, "Please fill in all fields.")
    .max(maxLength, `Please write less than ${maxLength} characters.`);

export const messageSchema = z.object({
    name: requiredText(200),
    email: emailRule,
    subject: requiredText(200),
    message: requiredText(5000)
});

export const subscriberSchema = z.object({ email: emailRule });

export const readMessagesSchema = z.object({ ids: z.array(z.int()).max(10000) });


/* ==================== Messages ==================== */

export async function saveMessage(message) {
    await db.contactMessage.create({ data: message });
}

// Oldest first, like the messages of the demo
export async function getMessages() {

    const messages = await db.contactMessage.findMany({ orderBy: { id: "asc" } });

    return messages.map(function ({ isRead, createdAt, ...message }) {
        return { ...message, date: createdAt, status: isRead ? "Read" : "New" };
    });
}

// Only the messages the admin saw, not one that arrived a moment ago
export async function markMessagesAsRead(ids) {
    await db.contactMessage.updateMany({ where: { id: { in: ids } }, data: { isRead: true } });
}


/* ==================== Newsletter ==================== */

export async function saveSubscriber(email) {

    const { count } = await db.subscriber.createMany({ data: { email }, skipDuplicates: true });

    if (count === 0) {
        throw new ApiError(409, "ALREADY_SUBSCRIBED", "This email is already subscribed to our newsletter.");
    }
}

export async function getSubscribers() {

    const subscribers = await db.subscriber.findMany();

    return subscribers.map(({ email, createdAt }) => ({ email, date: createdAt }));
}
