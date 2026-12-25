/* ==================================================
   WEBSITE
   Sends the store pages, and gives them their data.
================================================== */

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import express, { Router } from "express";
import { getCart, getWishlist } from "../cart.js";
import { getDashboardData } from "../dashboard.js";
import { getImage } from "../images.js";
import { getUserOrders } from "../orders.js";
import { getCategories, getProducts } from "../products.js";
import { getReviews } from "../reviews.js";
import { loadUser } from "../sessions.js";
import { getSettings } from "../settings.js";
import { formatUser } from "../users.js";

const WEBSITE_FOLDER = path.resolve(import.meta.dirname, "../../..");
const NOT_FOUND_PAGE = path.join(WEBSITE_FOLDER, "404.html");

// Only these folders are public. The server code is never sent.
const PUBLIC_FOLDERS = ["css", "js", "images", "pages", "dashboard"];

export const websiteRouter = Router();


/* ==================== Data for the Pages ==================== */

async function getServerData({ user, query }) {

    const [settings, products, categories, reviews, cart, wishlist, orders] = await Promise.all([
        getSettings(),
        getProducts(),
        getCategories(),
        getReviews(),
        user ? getCart(user.id) : [],
        user ? getWishlist(user.id) : [],
        user ? getUserOrders(user.id) : []
    ]);

    const data = {
        settings, products, categories, reviews,
        user: user && formatUser(user), cart, wishlist, orders
    };

    // The dashboard also gets the data of all customers
    return query.page === "dashboard" && user?.role === "Admin"
        ? { ...data, ...await getDashboardData() }
        : data;
}

// This replaces the empty js/server-data.js file. The pages load it before
// their other scripts, so the data is ready when they start.
websiteRouter.get("/js/server-data.js", async function (req, res) {

    let data;

    try {
        await loadUser(req);
        data = await getServerData(req);
    } catch (error) {
        console.error(error);
        data = {
            settings: {}, products: [], categories: [], reviews: [], user: null,
            cart: [], wishlist: [], orders: [], isUnavailable: true
        };
    }

    // "<" is escaped, so the data can never close a <script> tag
    const json = JSON.stringify(data).replaceAll("<", "\\u003c");

    res.set("Cache-Control", "no-store")
        .type("text/javascript")
        .send(`const SERVER_DATA = ${json};\n`);
});


/* ==================== Files ==================== */

websiteRouter.get(["/", "/index.html"], function (req, res) {
    res.sendFile(path.join(WEBSITE_FOLDER, "index.html"));
});

// The Back button must not show a page of a logged out customer
function doNotKeepPages(res, filePath) {
    if (filePath.endsWith(".html")) {
        res.set("Cache-Control", "no-store");
    }
}

// Only the admin can open the dashboard. Its data has its own check.
websiteRouter.use("/dashboard", async function (req, res, next) {

    await loadUser(req);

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
