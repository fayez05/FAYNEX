/* ==================================================
   CHECK LINKS
   Every link, image, script, and style used by the
   website must be a real file. Letter case matters,
   because GitHub Pages is case sensitive.
================================================== */

import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

const IGNORED_FOLDERS = ["node_modules", ".git", "test-results", "test-results-server", "playwright-report", "coverage"];


/* ==================== All Files ==================== */

function listFiles(folder = ".") {
    return readdirSync(folder, { withFileTypes: true }).flatMap(function (entry) {
        const filePath = path.posix.join(folder, entry.name);

        if (entry.isDirectory()) {
            return IGNORED_FOLDERS.includes(entry.name) ? [] : listFiles(filePath);
        }

        return [filePath];
    });
}

const files = listFiles();
const existingFiles = new Set(files);
const problems = [];
let checkedLinks = 0;


/* ==================== Check One Link ==================== */

function checkLink(file, link, folder = path.posix.dirname(file)) {

    const cleanLink = link.split(/[?#]/)[0];

    // Other websites, mailto:, data:, and links inside the same page
    if (!cleanLink || /^([a-z]+:|\/\/)/i.test(cleanLink)) {
        return;
    }

    checkedLinks += 1;

    // Links that start with /FAYNEX/ are from the root of the live website
    const target = cleanLink.startsWith("/")
        ? cleanLink.replace(/^\/(FAYNEX\/)?/, "") || "index.html"
        : path.posix.join(folder, cleanLink);

    if (!existingFiles.has(target)) {
        problems.push(`${file}: "${link}" does not exist`);
    }
}


/* ==================== Read The Files ==================== */

files.forEach(function (file) {

    const isHTML = file.endsWith(".html");
    const isCSS = file.endsWith(".css");
    const isWebsiteScript = file.startsWith("js/");

    if (!isHTML && !isCSS && !isWebsiteScript) {
        return;
    }

    const text = readFileSync(file, "utf8").replace(/<!--[\s\S]*?-->/g, "");

    if (isHTML) {
        for (const match of text.matchAll(/\s(?:href|src)="([^"]*)"/g)) {
            checkLink(file, match[1]);
        }
    }

    if (isHTML || isCSS) {
        for (const match of text.matchAll(/(?:url\(|@import\s+)["']?([^"')\s]+)/g)) {
            if (match[1] !== "url(") {
                checkLink(file, match[1]);
            }
        }
    }

    if (isWebsiteScript) {

        // Navbar and footer links
        for (const match of text.matchAll(/\$\{COMPONENTS_ROOT\}([^"`$]+)/g)) {
            checkLink(file, match[1], ".");
        }

        // Product images
        for (const match of text.matchAll(/image:\s*"([^"]+)"/g)) {
            checkLink(file, match[1], "images");
        }
    }
});


/* ==================== Result ==================== */

if (problems.length > 0) {
    console.error(`${problems.length} broken links:\n` + problems.join("\n"));
    process.exit(1);
}

console.log(`All ${checkedLinks} links are correct.`);
