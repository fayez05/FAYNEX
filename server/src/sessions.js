/* ==================================================
   SESSIONS
   Keeps the user logged in with a cookie.
================================================== */

import { createHash, randomBytes } from "node:crypto";
import { isProduction } from "./config.js";
import { db } from "./db.js";
import { ApiError } from "./errors.js";

const COOKIE_NAME = "faynex_session";
const REMEMBERED_DAYS = 30;
// Without "Remember me", the browser also forgets the cookie when it closes
const SHORT_DAYS = 1;

const COOKIE_OPTIONS = {
    // JavaScript in the page cannot read it
    httpOnly: true,
    // Other websites cannot send requests with it
    sameSite: "lax",
    // https only, on the live site
    secure: isProduction,
    path: "/"
};

function hashToken(token) {
    return createHash("sha256").update(token).digest("hex");
}


/* ==================== Start and End ==================== */

export async function startSession(res, userId, remember) {

    const token = randomBytes(32).toString("base64url");
    const days = remember ? REMEMBERED_DAYS : SHORT_DAYS;
    const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);

    // Old sessions of this user are not needed anymore
    await db.session.deleteMany({ where: { userId, expiresAt: { lt: new Date() } } });
    await db.session.create({ data: { tokenHash: hashToken(token), userId, expiresAt } });

    res.cookie(COOKIE_NAME, token, {
        ...COOKIE_OPTIONS,
        expires: remember ? expiresAt : undefined
    });
}

export async function endSession(req, res) {

    const token = req.cookies[COOKIE_NAME];

    if (token) {
        await db.session.deleteMany({ where: { tokenHash: hashToken(token) } });
    }

    res.clearCookie(COOKIE_NAME, COOKIE_OPTIONS);
}

// Log out everywhere, except in this browser
export async function endOtherSessions(req) {
    await db.session.deleteMany({
        where: {
            userId: req.user.id,
            tokenHash: { not: hashToken(req.cookies[COOKIE_NAME]) }
        }
    });
}


/* ==================== Who Sent the Request ==================== */

async function findUser(req) {

    const token = req.cookies[COOKIE_NAME];

    if (!token) {
        return null;
    }

    const session = await db.session.findUnique({
        where: { tokenHash: hashToken(token) },
        include: { user: true }
    });

    return session && session.expiresAt > new Date() ? session.user : null;
}

export async function loadUser(req, res, next) {
    req.user = await findUser(req);
    next?.();
}

export function requireUser(req, res, next) {

    if (!req.user) {
        throw new ApiError(401, "LOGIN_REQUIRED", "Please log in first.");
    }

    next();
}


// The admin runs the store, and cannot buy or review its products
export function requireCustomer(req, res, next) {
    requireUser(req, res, function () {

        if (req.user.role === "Admin") {
            throw new ApiError(403, "CUSTOMERS_ONLY", "An admin account cannot shop or write reviews.");
        }

        next();
    });
}

export function requireAdmin(req, res, next) {
    requireUser(req, res, function () {

        if (req.user.role !== "Admin") {
            throw new ApiError(403, "ADMIN_ONLY", "Only the store admin can do this.");
        }

        next();
    });
}


/* ==================== Requests From Other Websites ==================== */

// A second protection with the cookie option above: a page on
// another website cannot change anything here
export function refuseOtherWebsites(req, res, next) {

    const isChange = !["GET", "HEAD", "OPTIONS"].includes(req.method);
    const from = req.get("Sec-Fetch-Site");
    const origin = req.get("Origin");

    // Old browsers send only the address of the website
    const isOtherWebsite = from
        ? from !== "same-origin"
        : origin && origin.replace(/^https?:\/\//, "") !== req.get("Host");

    if (isChange && isOtherWebsite) {
        throw new ApiError(403, "FORBIDDEN", "This request is not allowed.");
    }

    next();
}
