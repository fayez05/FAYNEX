/* ==================================================
   WEBSITE
   Sends the store pages, and gives them their data.
================================================== */

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import express, { Router } from "express";
import { getAssistantState } from "../assistant.js";
import { getCart, getWishlist } from "../cart.js";
import { config } from "../config.js";
import { getDashboardData } from "../dashboard.js";
import { getImage } from "../images.js";
import { getUserOrders, hasCardPayments } from "../orders.js";
import { getUserPoints } from "../points.js";
import { countUserReviews } from "../reviews.js";
import { getPublicJson, toScriptJson } from "../public-data.js";
import { loadUser } from "../sessions.js";
import { formatUser } from "../users.js";

const WEBSITE_FOLDER = path.resolve(import.meta.dirname, "../../..");
const NOT_FOUND_PAGE = path.join(WEBSITE_FOLDER, "404.html");

// Only these folders are public. The server code is never sent.
const PUBLIC_FOLDERS = ["css", "js", "images", "pages", "dashboard"];

export const websiteRouter = Router();


/* ==================== Data for the Pages ==================== */

// Only what belongs to this visitor
async function getVisitorData(req) {

    const { user, query } = req;

    const [cart, wishlist, orders, points, reviewsCount] = await Promise.all([
        user ? getCart(user.id) : [],
        user ? getWishlist(user.id) : [],
        user ? getUserOrders(user.id) : [],
        user ? getUserPoints(user.id) : null,
        user ? countUserReviews(user.id) : 0
    ]);

    const data = {
        user: user && formatUser(user), cart, wishlist, orders, points, reviewsCount, hasCardPayments,
        assistant: getAssistantState(req)
    };

    // The dashboard also gets the data of all customers
    return query.page === "dashboard" && user?.role === "Admin"
        ? { ...data, canTranslate: Boolean(config.GEMINI_API_KEY), ...await getDashboardData() }
        : data;
}

// This replaces the empty js/server-data.js file. The pages load it before
// their other scripts, so the data is ready when they start.
websiteRouter.get("/js/server-data.js", async function (req, res) {

    let publicJson;
    let visitorData;

    try {
        await loadUser(req);
        [publicJson, visitorData] = await Promise.all([getPublicJson(), getVisitorData(req)]);
    } catch (error) {
        console.error(error);
        publicJson = toScriptJson({ settings: {}, products: [], categories: [], ratings: {} });
        visitorData = { user: null, cart: [], wishlist: [], orders: [], points: null, reviewsCount: 0, assistant: null, isUnavailable: true };
    }

    res.set("Cache-Control", "no-store")
        .type("text/javascript")
        .send(`const SERVER_DATA = { ...${publicJson}, ...${toScriptJson(visitorData)} };\n`);
});


/* ==================== Files ==================== */

// Without the database, the pages open like for a guest, and say that
// the store is not available
async function loadPageUser(req, res, next) {

    try {
        await loadUser(req);
    } catch (error) {
        console.error(error);
        req.user = null;
    }

    next();
}

// The store is for customers. An admin who opens it goes to the dashboard.
// The product page stays open, because the dashboard links to it,
// and the admin can also open the links of the emails.
const PAGES_FOR_EVERYONE = [
    "product-details.html", "reset-password.html", "confirm-email.html", "leave-newsletter.html"
];

websiteRouter.get(["/", "/index.html", "/pages/:file"], loadPageUser, function (req, res, next) {

    if (req.user?.role === "Admin" && !PAGES_FOR_EVERYONE.includes(req.params.file)) {
        res.redirect("/dashboard/dashboard.html");
        return;
    }

    next();
});

websiteRouter.get(["/", "/index.html"], function (req, res) {
    res.sendFile(path.join(WEBSITE_FOLDER, "index.html"));
});

// For Google and the other search engines
websiteRouter.get(["/robots.txt", "/sitemap.xml"], function (req, res) {
    res.sendFile(path.join(WEBSITE_FOLDER, req.path));
});

// The Back button must not show a page of a logged out customer
function doNotKeepPages(res, filePath) {
    if (filePath.endsWith(".html")) {
        res.set("Cache-Control", "no-store");
    }
}

// Only the admin can open the dashboard. Its data has its own check.
websiteRouter.use("/dashboard", loadPageUser, function (req, res, next) {

    if (req.user?.role !== "Admin") {
        res.redirect("/pages/login.html");
        return;
    }

    next();
});

PUBLIC_FOLDERS.forEach(function (folder) {
    websiteRouter.use(`/${folder}`, express.static(path.join(WEBSITE_FOLDER, folder), {
        index: false,
        redirect: false,
        setHeaders: doNotKeepPages
    }));
});

// Every new image has a new id, so the browser can keep it
websiteRouter.get("/uploads/:id", async function (req, res, next) {

    const image = await getImage(req.params.id);

    if (!image) {
        next();
        return;
    }

    res.set("Cache-Control", "public, max-age=31536000, immutable").type("image/jpeg").send(image);
});

websiteRouter.use(function (req, res) {
    res.status(404).sendFile(NOT_FOUND_PAGE);
});


/* ==================== Script Inside 404.html ==================== */

// Scripts written inside a page are blocked, except this known one
export function getNotFoundScriptHash() {
    const [, script] = /<script>([\s\S]*?)<\/script>/.exec(readFileSync(NOT_FOUND_PAGE, "utf8"));

    // The browser counts every line ending as \n
    return "'sha256-" + createHash("sha256")
        .update(script.replaceAll("\r\n", "\n"))
        .digest("base64") + "'";
}
