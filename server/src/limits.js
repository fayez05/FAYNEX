/* ==================================================
   LIMITS
   Stops programs that try many passwords or fill
   the database with accounts.
================================================== */

import { ipKeyGenerator, rateLimit } from "express-rate-limit";
import { config } from "./config.js";

const MINUTE = 60 * 1000;

function createLimit(options) {
    return rateLimit({
        standardHeaders: true,
        legacyHeaders: false,
        handler(req, res) {
            res.status(429).json({
                error: { code: "TOO_MANY_REQUESTS", message: "Too many tries. Please wait a few minutes." }
            });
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

// The same limit when a logged in customer changes the password
export const passwordLimit = createLimit({
    windowMs: 15 * MINUTE,
    limit: 10,
    skipSuccessfulRequests: true,
    keyGenerator: req => req.user.id
});

// The tests create many accounts
export const registerLimit = createLimit({
    windowMs: 60 * MINUTE,
    limit: config.NODE_ENV === "test" ? 1000 : 20
});

// Messages and newsletter emails, because no login is needed
export const contactLimit = createLimit({
    windowMs: 60 * MINUTE,
    limit: config.NODE_ENV === "test" ? 1000 : 10
});
