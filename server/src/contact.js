/* ==================================================
   CONTACT MESSAGES AND NEWSLETTER
================================================== */

import { z } from "zod";
import { db } from "./db.js";
import { config } from "./config.js";
import { sendEmail } from "./emails.js";
import { ApiError } from "./errors.js";
import { t } from "./i18n.js";
import { emailRule } from "./users.js";


/* ==================== Data Rules ==================== */

const requiredText = maxLength => z.string("errors.fieldsRequired").trim()
    .min(1, "errors.fieldsRequired")
    .max(maxLength, "errors.textTooLong");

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

// The newest ones. Oldest first, like the messages of the demo.
export async function getMessages() {

    const messages = await db.contactMessage.findMany({ orderBy: { id: "desc" }, take: 100 });

    return messages.reverse().map(function ({ isRead, createdAt, ...message }) {
        return { ...message, date: createdAt, status: isRead ? "Read" : "New" };
    });
}

// Only the messages the admin saw, not one that arrived a moment ago
export async function markMessagesAsRead(ids) {
    await db.contactMessage.updateMany({ where: { id: { in: ids } }, data: { isRead: true } });
}


/* ==================== Newsletter ==================== */

const badLeaveLink = "errors.badLeaveLink";

export const leaveSchema = z.object({ token: z.uuid(badLeaveLink) });

// The first email has the link to leave
async function sendWelcomeEmail(email, language) {

    const { leaveToken } = await db.subscriber.findUniqueOrThrow({ where: { email } });

    await sendEmail({
        to: email,
        language,
        subject: t(language, "emails.newsletterSubject"),
        title: t(language, "emails.newsletterTitle"),
        lines: [t(language, "emails.newsletterLine"), t(language, "emails.newsletterNote")],
        button: {
            text: t(language, "emails.leaveButton"),
            link: `${config.WEBSITE_URL}/pages/leave-newsletter.html#${leaveToken}`
        }
    });
}

export async function leaveNewsletter({ token }) {

    const { count } = await db.subscriber.deleteMany({ where: { leaveToken: token } });

    if (count === 0) {
        throw new ApiError(400, "BAD_LEAVE_LINK", badLeaveLink);
    }
}

export async function saveSubscriber(email, language) {

    const { count } = await db.subscriber.createMany({ data: { email }, skipDuplicates: true });

    if (count === 0) {
        throw new ApiError(409, "ALREADY_SUBSCRIBED", "errors.alreadySubscribed");
    }

    sendWelcomeEmail(email, language).catch(console.error);
}

export async function getSubscribers() {

    const subscribers = await db.$queryRaw`
        SELECT s."email", s."createdAt" AS "date", u."id" IS NOT NULL AS "hasAccount"
        FROM "Subscriber" s
        LEFT JOIN "User" u ON u."email" = s."email" AND u."role" = 'Customer'`;

    return subscribers;
}
