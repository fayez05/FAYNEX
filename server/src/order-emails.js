/* ==================================================
   ORDER EMAILS
   One email after the order, and one for every new status.
================================================== */

import { config } from "./config.js";
import { db } from "./db.js";
import { sendEmail } from "./emails.js";
import { formatPrice, t } from "./i18n.js";
import { getVariantName } from "./variants.js";


/* ==================== Texts ==================== */

// An order is Pending when it is new, or after the admin undoes a change
function getTexts(language, { orderNumber: number, status, payBefore }, isNew) {

    // The email of a card order leaves after the payment
    if (isNew && payBefore) {
        return {
            subject: t(language, "emails.paidOrderSubject", { number }),
            title: t(language, "emails.paidOrderTitle"),
            line: t(language, "emails.paidOrderLine", { number })
        };
    }

    return isNew ? {
        subject: t(language, "emails.newOrderSubject", { number }),
        title: t(language, "emails.newOrderTitle"),
        line: t(language, "emails.newOrderLine", { number })
    } : {
        subject: t(language, "emails.statusSubject", { number, status: t(language, `status.${status}`) }),
        title: t(language, "emails.statusTitle", { number }),
        line: t(language, `statusLine.${status}`)
    };
}


/* ==================== Products and Total ==================== */

function getRows(language, order) {

    const products = order.products.map(function ({ quantity, price, color = "", option = "", ...item }) {
        const name = getVariantName(item, { color, option }, language);

        return {
            name: `${quantity} × ${name}`,
            value: formatPrice(language, price * quantity)
        };
    });

    return [
        ...products,
        ...(order.discount > 0 ? [{ name: t(language, "emails.discount"), value: formatPrice(language, -order.discount) }] : []),
        ...(order.pointsUsed > 0 ? [{
            name: t(language, "emails.points", { points: order.pointsUsed }),
            value: formatPrice(language, -order.pointsDiscount)
        }] : []),
        { name: t(language, "emails.total"), value: formatPrice(language, order.total), isBold: true }
    ];
}


/* ==================== Send ==================== */

async function sendOrderEmail(order, isNew) {

    // Always to the account. The email in the checkout form can belong
    // to somebody else. A deleted account gets nothing.
    const user = order.userId && await db.user.findUnique({ where: { id: order.userId } });

    if (!user) {
        return;
    }

    const { language } = user;
    const { subject, title, line } = getTexts(language, order, isNew);
    const isRefunded = order.status === "Cancelled" && order.payBefore && order.paymentStatus !== "Unpaid";

    await sendEmail({
        to: user.email,
        name: user.firstName,
        language,
        subject,
        title,
        lines: [
            t(language, "emails.hello", { name: user.firstName }),
            line,
            ...(isRefunded ? [t(language, "emails.refundLine")] : [])
        ],
        rows: getRows(language, order),
        button: { text: t(language, "emails.ordersButton"), link: `${config.WEBSITE_URL}/pages/profile.html#orders` }
    });
}

// Not awaited: the order is saved, so nobody waits for the email
export function emailCustomer(order, isNew = false) {
    sendOrderEmail(order, isNew).catch(console.error);
}
