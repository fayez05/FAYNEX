import { Router } from "express";
import { couponCodeSchema, getActiveCoupon } from "../coupons.js";
import { validate } from "../errors.js";
import { getRequestLanguage } from "../i18n.js";
import { couponLimit, orderLimit, paymentLimit } from "../limits.js";
import { cancelMyOrder, getOrderId, getUserOrders, orderSchema, placeOrder } from "../orders.js";
import { checkMyPayment, refundCancelledOrder, startPayment, watchPayments } from "../payments.js";
import { getUserPoints } from "../points.js";
import { deleteReview, getProductReviews, reviewSchema, saveReview } from "../reviews.js";
import { requireCustomer } from "../sessions.js";

export const ordersRouter = Router();


/* ==================== Coupons ==================== */

// Guests can also use it in the cart
ordersRouter.post("/coupons/check", couponLimit, async function (req, res) {
    const { code } = validate(couponCodeSchema, req.body);

    res.json({ coupon: await getActiveCoupon(code, req.user?.id) });
});


/* ==================== Orders ==================== */

ordersRouter.get("/orders", requireCustomer, async function (req, res) {
    res.json({ orders: await getUserOrders(req.user.id) });
});

ordersRouter.post("/orders", requireCustomer, orderLimit, async function (req, res) {
    const order = await placeOrder(req.user.id, validate(orderSchema, req.body));

    // Cancels the order if it is not paid in time
    if (order.canPay) {
        watchPayments();
    }

    res.status(201).json({ order });
});

ordersRouter.post("/orders/:orderNumber/cancel", requireCustomer, async function (req, res) {
    const order = await refundCancelledOrder(await cancelMyOrder(req.user.id, req.params.orderNumber));

    res.json({ order, points: await getUserPoints(req.user.id) });
});


/* ==================== Card Payments ==================== */

// url: the page of PayTabs, or null when the order is already paid
ordersRouter.post("/orders/:orderNumber/pay", requireCustomer, paymentLimit, async function (req, res) {
    const orderId = getOrderId(req.params.orderNumber);

    res.json({ url: await startPayment(req.user.id, orderId, getRequestLanguage(req)) });
});

// The customer came back from the page of PayTabs
ordersRouter.post("/orders/:orderNumber/check-payment", requireCustomer, paymentLimit, async function (req, res) {
    res.json({ order: await checkMyPayment(req.user.id, getOrderId(req.params.orderNumber)) });
});


/* ==================== Reviews ==================== */

ordersRouter.get("/products/:id/reviews", async function (req, res) {
    res.json({ reviews: await getProductReviews(req.params.id, req.user?.id) });
});

ordersRouter.put("/products/:id/review", requireCustomer, async function (req, res) {
    await saveReview(req.user.id, req.params.id, validate(reviewSchema, req.body));
    res.json({ reviews: await getProductReviews(req.params.id, req.user.id) });
});

ordersRouter.delete("/products/:id/review", requireCustomer, async function (req, res) {
    await deleteReview(req.user.id, req.params.id);
    res.json({ reviews: await getProductReviews(req.params.id, req.user.id) });
});
