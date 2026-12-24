/* ==================================================
   APP
   Puts the parts of the server together.
================================================== */

import express from "express";
import helmet from "helmet";
import { isProduction } from "./config.js";
import { db } from "./db.js";
import { ApiError, handleErrors } from "./errors.js";
import { productsRouter } from "./routes/products.js";
import { getNotFoundScriptHash, websiteRouter } from "./routes/website.js";

export const app = express();


/* ==================== Security Headers ==================== */

app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            scriptSrc: ["'self'", getNotFoundScriptHash()],
            // Only the live site has https
            upgradeInsecureRequests: isProduction ? [] : null
        }
    },
    strictTransportSecurity: isProduction
}));

app.use(express.json());


/* ==================== API ==================== */

// The host uses this to know if the server and database work
app.get("/api/health", async function (req, res) {
    await db.$queryRaw`SELECT 1`;
    res.json({ status: "ok" });
});

app.use("/api", productsRouter);

app.use("/api", function () {
    throw new ApiError(404, "NOT_FOUND", "This API route does not exist.");
});


/* ==================== Website ==================== */

app.use(websiteRouter);

app.use(handleErrors);
