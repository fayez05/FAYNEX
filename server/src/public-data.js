/* ==================================================
   PUBLIC DATA
   The part of the page data that is the same for every
   visitor. It is kept in memory, so 100 visitors do not
   make the database read the same products 100 times.
================================================== */

import { config } from "./config.js";
import { getCategories } from "./categories.js";
import { getPointsSettings } from "./points.js";
import { getProducts } from "./products.js";
import { getReviews } from "./reviews.js";
import { getSettings } from "./settings.js";

// Only for a change that did not come through the API,
// because every API change clears the saved data at once.
// The tests change the database directly, so they keep nothing.
const MAX_AGE = config.NODE_ENV === "test" ? 0 : 60 * 1000;

let saved = null;

async function loadPublicData() {

    const [settings, pointsSettings, products, categories, reviews] = await Promise.all([
        getSettings(), getPointsSettings(), getProducts(), getCategories(), getReviews()
    ]);

    return toScriptJson({ settings, pointsSettings, products, categories, reviews });
}

// "<" is escaped, so the data can never close a <script> tag
export function toScriptJson(data) {
    return JSON.stringify(data).replaceAll("<", "\\u003c");
}

export function clearPublicData() {
    saved = null;
}

// Visitors who come at the same time wait for the same reading
export function getPublicJson() {

    if (!saved || saved.expiresAt <= Date.now()) {

        const reading = { json: loadPublicData(), expiresAt: Date.now() + MAX_AGE };

        saved = reading;

        // An error must not be kept
        reading.json.catch(function () {
            if (saved === reading) {
                clearPublicData();
            }
        });
    }

    return saved.json;
}


/* ==================== After Every Change ==================== */

// Clears the data after the change is saved and before the answer is
// sent, so the next page always shows the new data
export function clearAfterChange(req, res, next) {

    if (!["GET", "HEAD", "OPTIONS"].includes(req.method)) {
        const end = res.end;

        res.end = function (...values) {
            clearPublicData();
            return end.apply(res, values);
        };
    }

    next();
}
