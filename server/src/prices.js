/* ==================================================
   PRICES
   The server decides every amount. All amounts here are
   whole numbers (1 JOD = 100), because decimals like
   0.1 + 0.2 are not exact in JavaScript.
================================================== */

import { ApiError } from "./errors.js";

const TAX_PERCENT = 16;
const COUPONS = { FAYNEX10: 10 };

export const toCents = amount => Math.round(Number(amount) * 100);
const fromCents = cents => cents / 100;

// The products are saved without tax, and the customer sees and pays the
// price with tax. js/main.js has the same function for the pages.
export function addTax(price) {
    return fromCents(Math.round(toCents(price) * (100 + TAX_PERCENT) / 100));
}


/* ==================== Order Total ==================== */

// items: [{ price, quantity }], with prices that include the tax
export function calculateTotals(items, coupon = "") {

    if (coupon && !Object.hasOwn(COUPONS, coupon)) {
        throw new ApiError(400, "INVALID_COUPON", "This coupon code is not valid.");
    }

    const discountPercent = COUPONS[coupon] ?? 0;

    const subtotal = items.reduce(function (sum, item) {
        return sum + toCents(item.price) * item.quantity;
    }, 0);

    const discount = Math.round(subtotal * discountPercent / 100);
    const shipping = 0;
    const priceWithoutTax = Math.round((subtotal - discount) * 100 / (100 + TAX_PERCENT));

    return {
        subtotal: fromCents(subtotal),
        discount: fromCents(discount),
        shipping: fromCents(shipping),
        // The part of the total that is tax
        tax: fromCents(subtotal - discount - priceWithoutTax),
        total: fromCents(subtotal - discount + shipping)
    };
}
