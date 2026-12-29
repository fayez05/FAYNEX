/* ==================================================
   LIMITS
   Stops programs that try many passwords or fill
   the database with accounts.
================================================== */

import { ipKeyGenerator, rateLimit } from "express-rate-limit";
import { config } from "./config.js";
import { ApiError, handleErrors } from "./errors.js";

const MINUTE = 60 * 1000;

function createLimit(options) {
    return rateLimit({
        standardHeaders: true,
        legacyHeaders: false,
        handler(req, res) {
            handleErrors(new ApiError(429, "TOO_MANY_REQUESTS", "errors.tooManyTries"), req, res);
        },
        ...options
    });
}

// 10 wrong passwords for one email. Correct logins are not counted.
export const loginLimit = createLimit({
    windowMs: 15 * MINUTE,
    limit: 10,
    skipSuccessfulRequests: true,
    keyGenerator: req => `${ipKeyGenerator(req.ip)} ${String(req.body?.email).trim().toLowerCase()}`
});

// 30 wrong passwords from one address, for any email. Stops a program that
// tries one common password with many emails, and every check is slow work
// for the server. It is not 10, because one address can be a whole university.
export const loginAddressLimit = createLimit({
    windowMs: 15 * MINUTE,
    limit: 30,
    skipSuccessfulRequests: true
});

// Emails with a link. An email without an account has the same limit,
// so the limit does not show who has one. Only for this address: another
// person cannot stop the real owner. sendResetLink() has the limit for all.
export const resetEmailLimit = createLimit({
    windowMs: 60 * MINUTE,
    limit: 3,
    keyGenerator: req => `${ipKeyGenerator(req.ip)} ${String(req.body?.email).trim().toLowerCase()}`
});

// The link to confirm the email, sent again
export const confirmEmailLimit = createLimit({
    windowMs: 60 * MINUTE,
    limit: 3,
    keyGenerator: req => req.user.id
});

// So one visitor cannot use all the emails of the day
export const resetAddressLimit = createLimit({
    windowMs: 60 * MINUTE,
    limit: config.NODE_ENV === "test" ? 1000 : 10
});

// The same limit for every change that asks for the current password
export const passwordLimit = createLimit({
    windowMs: 15 * MINUTE,
    limit: 10,
    skipSuccessfulRequests: true,
    keyGenerator: req => req.user.id
});

export const pictureLimit = createLimit({
    windowMs: 60 * MINUTE,
    limit: 30,
    keyGenerator: req => req.user.id
});

// The tests create many accounts
export const registerLimit = createLimit({
    windowMs: 60 * MINUTE,
    limit: config.NODE_ENV === "test" ? 1000 : 20
});

// So one account cannot fill the store with fake orders
export const orderLimit = createLimit({
    windowMs: 60 * MINUTE,
    limit: 20,
    keyGenerator: req => req.user.id
});

// Every try asks PayTabs
export const paymentLimit = createLimit({
    windowMs: 60 * MINUTE,
    limit: 60,
    keyGenerator: req => req.user.id
});

// 30 wrong coupons, so nobody can try all the codes
export const couponLimit = createLimit({
    windowMs: 15 * MINUTE,
    limit: 30,
    skipSuccessfulRequests: true
});

// The "Translate" button of the admin, because the free plan has a limit
export const translateLimit = createLimit({
    windowMs: 60 * MINUTE,
    limit: 60,
    keyGenerator: req => req.user.id
});

// Messages and newsletter emails, because no login is needed
export const contactLimit = createLimit({
    windowMs: 60 * MINUTE,
    limit: config.NODE_ENV === "test" ? 1000 : 10
});
