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


/* ==================== Order Total ==================== */

// items: [{ price, quantity }]
export function calculateTotals(items, coupon = "") {

    if (coupon && !Object.hasOwn(COUPONS, coupon)) {
        throw new ApiError(400, "INVALID_COUPON", "This coupon code is not valid.");
    }

    const discountPercent = COUPONS[coupon] ?? 0;

    const subtotal = items.reduce(function (sum, item) {
        return sum + toCents(item.price) * item.quantity;
    }, 0);

    const discount = Math.round(subtotal * discountPercent / 100);
    const tax = Math.round((subtotal - discount) * TAX_PERCENT / 100);
    const shipping = 0;

    return {
        subtotal: fromCents(subtotal),
        discount: fromCents(discount),
        shipping: fromCents(shipping),
        tax: fromCents(tax),
        total: fromCents(subtotal - discount + tax + shipping)
    };
}
