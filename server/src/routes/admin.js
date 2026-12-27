import express, { Router } from "express";
import { z } from "zod";
import { addProduct, deleteProduct, editProduct, offerSchema, productSchema, saveOffer } from "../admin-products.js";
import { getAuditLog, saveToAuditLog } from "../audit-log.js";
import { addCategory, categorySchema, deleteCategory, editCategory } from "../categories.js";
import { markMessagesAsRead, readMessagesSchema } from "../contact.js";
import { addCoupon, couponEditSchema, couponSchema, deleteCoupon, editCoupon } from "../coupons.js";
import { getDashboardData } from "../dashboard.js";
import { validate } from "../errors.js";
import { saveImage } from "../images.js";
import { changeOrderStatus } from "../orders.js";
import { requireAdmin } from "../sessions.js";
import { saveSettings, settingsSchema } from "../settings.js";

export const adminRouter = Router();

// Every route in this file is for the admin only
adminRouter.use(requireAdmin);


/* ==================== Read ==================== */

adminRouter.get("/dashboard", async function (req, res) {
    res.json(await getDashboardData());
});

// To check TRUST_PROXY on a new host: this must be your own address
adminRouter.get("/my-address", function (req, res) {
    res.json({ address: req.ip });
});

adminRouter.get("/audit-log", async function (req, res) {
    res.json({ logs: await getAuditLog() });
});


/* ==================== Products ==================== */

adminRouter.post("/images", express.raw({ type: "image/jpeg", limit: "2mb" }), async function (req, res) {
    res.status(201).json({ image: await saveImage(req.body) });
});

adminRouter.post("/products", async function (req, res) {
    const product = await addProduct(req.user.id, validate(productSchema, req.body));

    res.status(201).json({ product });
});

adminRouter.put("/products/:id", async function (req, res) {
    const product = await editProduct(req.user.id, req.params.id, validate(productSchema, req.body));

    res.json({ product });
});

adminRouter.delete("/products/:id", async function (req, res) {
    await deleteProduct(req.user.id, req.params.id);
    res.status(204).end();
});


/* ==================== Offers and Coupons ==================== */

adminRouter.put("/offers", async function (req, res) {
    res.json({ products: await saveOffer(req.user.id, validate(offerSchema, req.body)) });
});

adminRouter.post("/coupons", async function (req, res) {
    res.status(201).json({ coupon: await addCoupon(req.user.id, validate(couponSchema, req.body)) });
});

adminRouter.put("/coupons/:code", async function (req, res) {
    const changes = validate(couponEditSchema, req.body);

    res.json({ coupon: await editCoupon(req.user.id, req.params.code, changes) });
});

adminRouter.delete("/coupons/:code", async function (req, res) {
    await deleteCoupon(req.user.id, req.params.code);
    res.status(204).end();
});


/* ==================== Categories ==================== */

adminRouter.post("/categories", async function (req, res) {
    const category = await addCategory(req.user.id, validate(categorySchema, req.body));

    res.status(201).json({ category });
});

adminRouter.put("/categories/:id", async function (req, res) {
    const category = await editCategory(req.user.id, req.params.id, validate(categorySchema, req.body));

    res.json({ category });
});

adminRouter.delete("/categories/:id", async function (req, res) {
    await deleteCategory(req.user.id, req.params.id);
    res.status(204).end();
});


/* ==================== Orders ==================== */

const statusSchema = z.object({
    status: z.enum(["Pending", "Processing", "Shipped", "Delivered", "Cancelled"])
});

adminRouter.put("/orders/:orderNumber/status", async function (req, res) {

    const { orderNumber } = req.params;
    const { status } = validate(statusSchema, req.body);

    const order = await changeOrderStatus(orderNumber, status, function (oldOrder, transaction) {
        return saveToAuditLog(transaction, req.user.id, "order.status", orderNumber, {
            status: { from: oldOrder.status, to: status }
        });
    });

    res.json({ order });
});


/* ==================== Messages and Settings ==================== */

adminRouter.post("/messages/read", async function (req, res) {
    await markMessagesAsRead(validate(readMessagesSchema, req.body).ids);
    res.status(204).end();
});

adminRouter.put("/settings", async function (req, res) {
    res.json({ settings: await saveSettings(req.user.id, validate(settingsSchema, req.body)) });
});
