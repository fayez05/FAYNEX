/* The requests that come from PayTabs, or from its page. They come from
   another website, so they are outside the rules of the other routes. */

import express, { Router } from "express";
import { hasCardPayments } from "../orders.js";
import { checkPayment } from "../payments.js";
import { isSignedByPaytabs } from "../paytabs.js";

export const paytabsRouter = Router();


/* ==================== PayTabs Has News ==================== */

paytabsRouter.post("/callback", express.raw({ type: () => true }), async function (req, res) {

    if (!hasCardPayments || !Buffer.isBuffer(req.body) || !isSignedByPaytabs(req.body, req.get("Signature"))) {
        res.sendStatus(403);
        return;
    }

    // Only the name is used. checkPayment() asks PayTabs for everything else.
    await checkPayment(String(JSON.parse(req.body).cart_id));

    res.sendStatus(200);
});


/* ==================== The Customer Comes Back ==================== */

// Changes nothing. The Order Complete page asks the server for the result.
paytabsRouter.all("/return/:orderNumber", function (req, res) {
    res.redirect(303, `/pages/order-complete.html?order=${encodeURIComponent(req.params.orderNumber)}`);
});
