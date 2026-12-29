/* ==================================================
   APP
   Puts the parts of the server together.
================================================== */

import cookieParser from "cookie-parser";
import express from "express";
import helmet from "helmet";
import { config, isProduction } from "./config.js";
import { db } from "./db.js";
import { ApiError, checkAddress, checkJsonValue, handleErrors } from "./errors.js";
import { clearAfterChange } from "./public-data.js";
import { accountRouter } from "./routes/account.js";
import { adminRouter } from "./routes/admin.js";
import { assistantRouter } from "./routes/assistant.js";
import { cartRouter } from "./routes/cart.js";
import { contactRouter } from "./routes/contact.js";
import { ordersRouter } from "./routes/orders.js";
import { productsRouter } from "./routes/products.js";
import { getNotFoundScriptHash, websiteRouter } from "./routes/website.js";
import { paytabsRouter } from "./routes/paytabs.js";
import { loadUser, refuseOtherWebsites } from "./sessions.js";

export const app = express();

// The limits need the address of the visitor, not of the host's proxy
app.set("trust proxy", config.TRUST_PROXY);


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

// Before express.json(), because the signature of PayTabs is for the exact text
app.use("/api/payments", paytabsRouter);

app.use(express.json({ reviver: checkJsonValue }));
app.use(cookieParser());


/* ==================== API ==================== */

// The host uses this to know if the server and database work
app.get("/api/health", async function (req, res) {
    await db.$queryRaw`SELECT 1`;
    res.json({ status: "ok" });
});

app.use("/api", checkAddress, refuseOtherWebsites, clearAfterChange, loadUser);
app.use("/api", productsRouter);
app.use("/api", accountRouter);
app.use("/api", cartRouter);
app.use("/api", ordersRouter);
app.use("/api", contactRouter);
app.use("/api", assistantRouter);
app.use("/api/admin", adminRouter);

app.use("/api", function () {
    throw new ApiError(404, "NOT_FOUND", "errors.routeNotFound");
});


/* ==================== Website ==================== */

app.use(websiteRouter);

app.use(handleErrors);
