/* ==================================================
   COVERAGE
   Counts which lines of the website JavaScript run
   during the tests. "npm run coverage" shows the result.
================================================== */

import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { createInstrumenter } from "istanbul-lib-instrument";

const RESULTS_FOLDER = ".nyc_output";


/* ==================== Remove Old Results ==================== */

// Playwright runs this once, before all tests
export default function removeOldResults() {
    rmSync(RESULTS_FOLDER, { recursive: true, force: true });
    mkdirSync(RESULTS_FOLDER);
}


/* ==================== Start Counting ==================== */

export async function startCoverage(page) {

    const files = {};

    // Give the browser a copy of each script that counts its lines
    await page.route(/\/js\/[\w-]+\.js/, function (route) {

        const filePath = path.resolve(new URL(route.request().url()).pathname.slice(1));
        const instrumenter = createInstrumenter({ esModules: false });
        const body = instrumenter.instrumentSync(readFileSync(filePath, "utf8"), filePath);

        files[filePath] = instrumenter.lastFileCoverage();

        return route.fulfill({ contentType: "text/javascript", body });
    });

    // The counts are lost when the page changes, so keep them in the tab
    await page.addInitScript(function () {
        window.addEventListener("pagehide", function () {

            const counts = {};

            Object.entries(window.__coverage__ || {}).forEach(function ([file, { s, f, b }]) {
                counts[file] = { s, f, b };
            });

            const savedCounts = JSON.parse(sessionStorage.getItem("testCoverage") || "[]");

            sessionStorage.setItem("testCoverage", JSON.stringify([...savedCounts, counts]));
        });
    });

    return files;
}


/* ==================== Save The Counts ==================== */

export async function saveCoverage(page, files) {

    const visitedPages = await page.evaluate(function () {
        return [
            ...JSON.parse(sessionStorage.getItem("testCoverage") || "[]"),
            window.__coverage__ || {}
        ];
    });

    visitedPages.forEach(function (counts) {

        const result = {};

        Object.entries(counts).forEach(function ([file, { s, f, b }]) {
            result[file] = { ...files[file], s, f, b };
        });

        writeFileSync(path.join(RESULTS_FOLDER, `${randomUUID()}.json`), JSON.stringify(result));
    });
}
