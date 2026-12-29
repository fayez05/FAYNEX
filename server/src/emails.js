/* ==================================================
   EMAILS
   Sent with the API of Brevo (https://developers.brevo.com),
   because the free host does not allow SMTP.
================================================== */

import { config, isProduction } from "./config.js";
import { LANGUAGES, t } from "./i18n.js";

const API_URL = "https://api.brevo.com/v3/smtp/email";

// Do not wait forever for an answer
const TIMEOUT = 15 * 1000;


/* ==================== Layout ==================== */

// The names come from the customers, so they must never become HTML
function escapeHtml(text) {
    return String(text)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;");
}

// Email programs read only simple HTML, with the styles inside every element.
// rows (optional): [{ name, value, isBold }], like the products of an order
// button (optional): { text, link }
function createHtml({ language, title, lines, rows = [], button }) {

    const { direction } = LANGUAGES[language];
    const end = direction === "rtl" ? "left" : "right";

    const paragraphs = lines
        .map(line => `<p style="margin:0 0 16px;line-height:1.6">${escapeHtml(line)}</p>`)
        .join("");

    const table = rows.length > 0 ? `
        <table style="width:100%;border-collapse:collapse">
            ${rows.map(({ name, value, isBold }) => `<tr style="font-weight:${isBold ? "bold" : "normal"}">
                <td style="padding:12px 0;border-top:1px solid #E2E8F0">${escapeHtml(name)}</td>
                <td style="padding:12px 0;border-top:1px solid #E2E8F0;text-align:${end};white-space:nowrap">${escapeHtml(value)}</td>
            </tr>`).join("")}
        </table>` : "";

    const link = button ? `
        <p style="margin:24px 0">
            <a href="${escapeHtml(button.link)}" style="display:inline-block;padding:14px 28px;background:#0E7490;color:#FFFFFF;border-radius:8px;text-decoration:none;font-weight:bold">${escapeHtml(button.text)}</a>
        </p>` : "";

    return `<!DOCTYPE html>
<html lang="${language}" dir="${direction}">
<body dir="${direction}" style="margin:0;padding:24px;background:#F1F5F9;font-family:Arial,sans-serif;color:#111827">
    <div style="max-width:560px;margin:0 auto;padding:32px;background:#FFFFFF;border-radius:16px">
        <p style="margin:0 0 24px;font-size:22px;font-weight:bold;color:#0E7490">${t(language, "emails.storeName")}</p>
        <h1 style="margin:0 0 16px;font-size:22px">${escapeHtml(title)}</h1>
        ${paragraphs}${table}${link}
    </div>
</body>
</html>`;
}

// For email programs that do not show HTML
function createText({ title, lines, rows = [], button }) {

    const table = rows.map(({ name, value }) => `${name}: ${value}`).join("\n");
    const link = button && `${button.text}: ${button.link}`;

    return [title, ...lines, table, link].filter(Boolean).join("\n\n");
}


/* ==================== Send ==================== */

async function sendWithBrevo({ to, name, subject, ...content }) {

    const senderName = t(content.language, "emails.storeName");

    const response = await fetch(API_URL, {
        method: "POST",
        headers: { "api-key": config.BREVO_API_KEY, "Content-Type": "application/json" },
        body: JSON.stringify({
            sender: { name: senderName, email: config.EMAIL_FROM },
            to: [{ email: to, name }],
            subject,
            htmlContent: createHtml(content),
            textContent: createText(content)
        }),
        signal: AbortSignal.timeout(TIMEOUT)
    });

    if (!response.ok) {
        const { code } = await response.json().catch(() => ({}));
        throw new Error(`Brevo answered ${response.status} ${code ?? ""}`);
    }
}

// email: { language, to, name, subject, title, lines, rows, button }
// A problem with the email never stops the work of the customer,
// so it is only written in the server log, without the address.
// Then the answer is false.
export async function sendEmail(email) {

    if (!config.BREVO_API_KEY) {

        // On your computer, read the email in the terminal
        if (config.NODE_ENV === "development") {
            console.log(`\nEmail to ${email.to}: ${email.subject}\n\n${createText(email)}\n`);
        }

        if (isProduction) {
            console.error("Email not sent: BREVO_API_KEY is missing.");
        }

        return true;
    }

    try {
        await sendWithBrevo(email);
        return true;
    } catch (error) {
        console.error(`Email not sent (${email.subject}): ${error.message}`);
        return false;
    }
}
