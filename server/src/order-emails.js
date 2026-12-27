/* ==================================================
   ORDER EMAILS
   One email after the order, and one for every new status.
================================================== */

import { config } from "./config.js";
import { db } from "./db.js";
import { sendEmail } from "./emails.js";

const formatPrice = price => price.toLocaleString("en-US", {
    minimumFractionDigits: 2, maximumFractionDigits: 2
}) + " JOD";


/* ==================== Texts ==================== */

// An order is Pending when it is new, or after the admin undoes a change
const STATUS_TEXTS = {
    Pending: "Your order is waiting to be prepared.",
    Processing: "We are preparing your order.",
    Shipped: "Your order is on its way to you.",
    Delivered: "Your order has been delivered. We hope you enjoy it.",
    Cancelled: "Your order has been cancelled."
};

function getTexts({ orderNumber, status }, isNew) {
    return isNew ? {
        subject: `We received your order ${orderNumber}`,
        title: "Thank you for your order",
        line: `We received your order ${orderNumber}, and we will write to you when it moves.`
    } : {
        subject: `Order ${orderNumber}: ${status}`,
        title: `Order ${orderNumber}`,
        line: STATUS_TEXTS[status]
    };
}


/* ==================== Products and Total ==================== */

function getRows(order) {

    const products = order.products.map(function ({ name, color, option, quantity, price }) {
        const choice = [color, option].filter(Boolean).join(", ");

        return {
            name: `${quantity} × ${name}${choice ? ` (${choice})` : ""}`,
            value: formatPrice(price * quantity)
        };
    });

    return [
        ...products,
        ...(order.discount > 0 ? [{ name: "Discount", value: "-" + formatPrice(order.discount) }] : []),
        { name: "Total, with tax", value: formatPrice(order.total), isBold: true }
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

    const { subject, title, line } = getTexts(order, isNew);

    await sendEmail({
        to: user.email,
        name: user.firstName,
        subject,
        title,
        lines: [`Hello ${user.firstName},`, line],
        rows: getRows(order),
        button: { text: "See my orders", link: `${config.WEBSITE_URL}/pages/profile.html#orders` }
    });
}

// Not awaited: the order is saved, so nobody waits for the email
export function emailCustomer(order, isNew = false) {
    sendOrderEmail(order, isNew).catch(console.error);
}
