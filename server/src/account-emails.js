/* ==================================================
   ACCOUNT EMAILS
   Confirming the email of an account, and telling the
   owner when the email or password changes.
================================================== */

import { z } from "zod";
import { config } from "./config.js";
import { db } from "./db.js";
import { sendEmail } from "./emails.js";
import { ApiError } from "./errors.js";
import { t } from "./i18n.js";
import { createToken, hashToken } from "./tokens.js";


/* ==================== Confirm the Email ==================== */

const badLink = "errors.badConfirmLink";

export const tokenSchema = z.object({ token: z.string(badLink).min(1, badLink).max(100, badLink) });

// The account works without it, and the profile reminds the customer.
// A new link replaces the old one.
async function sendConfirmLink({ id, email, firstName, language }) {

    const token = createToken();

    // Another tab can confirm it, or change the email, at the same moment
    const { count } = await db.user.updateMany({
        where: { id, email, emailConfirmedAt: null },
        data: { emailTokenHash: hashToken(token) }
    });

    if (count === 0) {
        return;
    }

    await sendEmail({
        to: email,
        name: firstName,
        language,
        subject: t(language, "emails.confirmSubject"),
        title: t(language, "emails.confirmSubject"),
        lines: [
            t(language, "emails.hello", { name: firstName }),
            t(language, "emails.confirmLine"),
            t(language, "emails.confirmNote")
        ],
        button: {
            text: t(language, "emails.confirmButton"),
            // After the "#" it is not sent to any server or saved in a log
            link: `${config.WEBSITE_URL}/pages/confirm-email.html#${token}`
        }
    });
}

// Not awaited: the account is saved, so nobody waits for the email
export function emailConfirmLink(user) {
    sendConfirmLink(user).catch(console.error);
}

export async function confirmEmail({ token }) {

    const { count } = await db.user.updateMany({
        where: { emailTokenHash: hashToken(token) },
        data: { emailConfirmedAt: new Date(), emailTokenHash: null }
    });

    if (count === 0) {
        throw new ApiError(400, "BAD_CONFIRM_LINK", badLink);
    }
}


/* ==================== After a Change ==================== */

const CHANGES = {
    email: { subject: "emails.emailChangedSubject", line: "emails.emailChangedLine" },
    password: { subject: "emails.passwordChangedSubject", line: "emails.passwordChangedLine" }
};

// change: "email" or "password". For a new email, user is the account
// from before, so the owner of the old one knows about it.
export function emailAccountChange({ email, firstName, language }, change) {

    const { subject, line } = CHANGES[change];

    sendEmail({
        to: email,
        name: firstName,
        language,
        subject: t(language, subject),
        title: t(language, subject),
        lines: [
            t(language, "emails.hello", { name: firstName }),
            t(language, line),
            t(language, "emails.changeNote")
        ],
        button: { text: t(language, "emails.contactButton"), link: `${config.WEBSITE_URL}/pages/contact.html` }
    }).catch(console.error);
}
