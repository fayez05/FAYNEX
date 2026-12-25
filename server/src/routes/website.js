/* ==================================================
   WEBSITE
   Sends the store pages, and gives them their data.
================================================== */

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import express, { Router } from "express";
import { getCategories, getProducts } from "../products.js";

const WEBSITE_FOLDER = path.resolve(import.meta.dirname, "../../..");
const NOT_FOUND_PAGE = path.join(WEBSITE_FOLDER, "404.html");

// Only these folders are public. The server code is never sent.
const PUBLIC_FOLDERS = ["css", "js", "images", "pages", "dashboard"];

export const websiteRouter = Router();


/* ==================== Data for the Pages ==================== */

async function getServerData() {

    const [products, categories] = await Promise.all([getProducts(), getCategories()]);

    return { products, categories };
}

// This replaces the empty js/server-data.js file. The pages load it before
// their other scripts, so the data is ready when they start.
websiteRouter.get("/js/server-data.js", async function (req, res) {

    let data;

    try {
        data = await getServerData();
    } catch (error) {
        console.error(error);
        data = { products: [], categories: [], isUnavailable: true };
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

PUBLIC_FOLDERS.forEach(function (folder) {
    websiteRouter.use(`/${folder}`, express.static(path.join(WEBSITE_FOLDER, folder), {
        index: false,
        redirect: false
    }));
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
