import { Router } from "express";
import { validate } from "../errors.js";
import { orderLimit } from "../limits.js";
import { cancelMyOrder, getUserOrders, orderSchema, placeOrder } from "../orders.js";
import { deleteReview, getReviews, reviewSchema, saveReview } from "../reviews.js";
import { requireCustomer } from "../sessions.js";

export const ordersRouter = Router();


/* ==================== Orders ==================== */

ordersRouter.get("/orders", requireCustomer, async function (req, res) {
    res.json({ orders: await getUserOrders(req.user.id) });
});

ordersRouter.post("/orders", requireCustomer, orderLimit, async function (req, res) {
    const order = await placeOrder(req.user.id, validate(orderSchema, req.body));

    res.status(201).json({ order });
});

ordersRouter.post("/orders/:orderNumber/cancel", requireCustomer, async function (req, res) {
    res.json({ order: await cancelMyOrder(req.user.id, req.params.orderNumber) });
});


/* ==================== Reviews ==================== */

ordersRouter.get("/reviews", async function (req, res) {
    res.json({ reviews: await getReviews() });
});

ordersRouter.put("/products/:id/review", requireCustomer, async function (req, res) {
    await saveReview(req.user.id, req.params.id, validate(reviewSchema, req.body));
    res.json({ reviews: await getReviews() });
});

ordersRouter.delete("/products/:id/review", requireCustomer, async function (req, res) {
    await deleteReview(req.user.id, req.params.id);
    res.json({ reviews: await getReviews() });
});
