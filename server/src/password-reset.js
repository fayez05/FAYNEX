/* ==================================================
   PASSWORD RESET
   A forgotten password is changed with a link that is
   sent by email. It works once, for 30 minutes.
================================================== */

import { z } from "zod";
import { config } from "./config.js";
import { db } from "./db.js";
import { sendEmail } from "./emails.js";
import { ApiError } from "./errors.js";
import { t } from "./i18n.js";
import { hashPassword } from "./passwords.js";
import { createToken, hashToken } from "./tokens.js";
import { emailRule, passwordRule } from "./users.js";

const LINK_MINUTES = 30;

// Somebody can write the email of another person again and again. The
// last link still works, so there is no new email before this time.
const MINUTES_BETWEEN_LINKS = 5;


/* ==================== Data Rules ==================== */

export const forgotPasswordSchema = z.object({ email: emailRule });

const badLink = "errors.badResetLink";

export const resetPasswordSchema = z.object({
    token: z.string(badLink).min(1, badLink).max(100, badLink),
    password: passwordRule
});


/* ==================== Send the Link ==================== */

// A new link replaces the old one
export async function createResetToken(userId, transaction = db) {

    const token = createToken();

    const data = {
        tokenHash: hashToken(token),
        expiresAt: new Date(Date.now() + LINK_MINUTES * 60 * 1000)
    };

    await transaction.passwordReset.upsert({ where: { userId }, create: { userId, ...data }, update: data });

    return token;
}

function wasSentNow(resetLink) {

    const minutesLeft = resetLink ? (resetLink.expiresAt - Date.now()) / (60 * 1000) : 0;

    return minutesLeft > LINK_MINUTES - MINUTES_BETWEEN_LINKS;
}

// Many requests at the same moment wait here, so only the first one gets a token
function createNextToken(userId) {
    return db.$transaction(async function (transaction) {

        await transaction.$queryRaw`SELECT 1 FROM "User" WHERE "id" = ${userId} FOR UPDATE`;

        const resetLink = await transaction.passwordReset.findUnique({ where: { userId } });

        return wasSentNow(resetLink) ? null : createResetToken(userId, transaction);
    });
}

export async function sendResetLink({ email }) {

    const user = await db.user.findUnique({ where: { email } });
    const token = user && await createNextToken(user.id);

    if (!token) {
        return;
    }

    // The address comes from the settings of the server, never from the
    // request. After the "#" it is not sent to any server or saved in a log.
    const link = `${config.WEBSITE_URL}/pages/reset-password.html#${token}`;
    const { language } = user;

    const isSent = await sendEmail({
        to: user.email,
        name: user.firstName,
        language,
        subject: t(language, "emails.resetSubject"),
        title: t(language, "emails.resetTitle"),
        lines: [
            t(language, "emails.hello", { name: user.firstName }),
            t(language, "emails.resetLine", { minutes: LINK_MINUTES }),
            t(language, "emails.resetNote")
        ],
        button: { text: t(language, "emails.resetButton"), link }
    });

    // The customer can ask again at once
    if (!isSent) {
        await db.passwordReset.deleteMany({ where: { tokenHash: hashToken(token) } });
    }
}


/* ==================== Choose a New Password ==================== */

export async function resetPassword({ token, password }) {

    const link = { tokenHash: hashToken(token), expiresAt: { gt: new Date() } };
    const linkError = new ApiError(400, "BAD_RESET_LINK", badLink);

    const reset = await db.passwordReset.findFirst({ where: link });

    // The password hash below is slow work, so it is only for a correct link
    if (!reset) {
        throw linkError;
    }

    const passwordHash = await hashPassword(password);

    return db.$transaction(async function (transaction) {

        // Two clicks at the same moment: only one of them deletes the link
        const { count } = await transaction.passwordReset.deleteMany({ where: link });

        if (count === 0) {
            throw linkError;
        }

        const { emailConfirmedAt } = await transaction.user.findUniqueOrThrow({ where: { id: reset.userId } });

        // Log out everywhere, so nobody stays in with the old password.
        // The link was in the email, so this also confirms the email.
        return transaction.user.update({
            where: { id: reset.userId },
            data: {
                passwordHash, sessions: { deleteMany: {} },
                emailConfirmedAt: emailConfirmedAt ?? new Date(), emailTokenHash: null
            }
        });
    });
}
