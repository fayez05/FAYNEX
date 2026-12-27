/* ==================================================
   PASSWORD RESET
   A forgotten password is changed with a link that is
   sent by email. It works once, for 30 minutes.
================================================== */

import { createHash, randomBytes } from "node:crypto";
import { z } from "zod";
import { config } from "./config.js";
import { db } from "./db.js";
import { sendEmail } from "./emails.js";
import { ApiError } from "./errors.js";
import { t } from "./i18n.js";
import { hashPassword } from "./passwords.js";
import { emailRule, passwordRule } from "./users.js";

const LINK_MINUTES = 30;


/* ==================== Data Rules ==================== */

export const forgotPasswordSchema = z.object({ email: emailRule });

const badLink = "errors.badResetLink";

export const resetPasswordSchema = z.object({
    token: z.string(badLink).min(1, badLink).max(100, badLink),
    password: passwordRule
});


/* ==================== Send the Link ==================== */

// The link has the token, the database has only its hash
function hashToken(token) {
    return createHash("sha256").update(token).digest("hex");
}

// A new link replaces the old one
export async function createResetToken(userId) {

    const token = randomBytes(32).toString("base64url");

    const data = {
        tokenHash: hashToken(token),
        expiresAt: new Date(Date.now() + LINK_MINUTES * 60 * 1000)
    };

    await db.passwordReset.upsert({ where: { userId }, create: { userId, ...data }, update: data });

    return token;
}

export async function sendResetLink({ email }) {

    const user = await db.user.findUnique({ where: { email } });

    if (!user) {
        return;
    }

    // The address comes from the settings of the server, never from the
    // request. After the "#" it is not sent to any server or saved in a log.
    const token = await createResetToken(user.id);
    const link = `${config.WEBSITE_URL}/pages/reset-password.html#${token}`;
    const { language } = user;

    await sendEmail({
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

    await db.$transaction(async function (transaction) {

        // Two clicks at the same moment: only one of them deletes the link
        const { count } = await transaction.passwordReset.deleteMany({ where: link });

        if (count === 0) {
            throw linkError;
        }

        // Log out everywhere, so nobody stays in with the old password
        await transaction.user.update({
            where: { id: reset.userId },
            data: { passwordHash, sessions: { deleteMany: {} } }
        });
    });
}
