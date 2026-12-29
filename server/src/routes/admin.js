import express, { Router } from "express";
import { z } from "zod";
import { addProduct, deleteProduct, editProduct, offerSchema, productSchema, saveOffer } from "../admin-products.js";
import { getAuditLog, saveToAuditLog } from "../audit-log.js";
import { addCategory, categorySchema, deleteCategory, editCategory } from "../categories.js";
import { markMessagesAsRead, readMessagesSchema } from "../contact.js";
import { addCoupon, couponEditSchema, couponSchema, deleteCoupon, editCoupon } from "../coupons.js";
import {
    auditLogSchema, customersListSchema, getCustomersList, getDashboardData, getOrdersList, getProductSales,
    getSales, getStoreNumbers, numbersSchema, ordersListSchema, salesSchema
} from "../dashboard.js";
import { describeProduct, describeSchema } from "../describe.js";
import { validate } from "../errors.js";
import { saveImage } from "../images.js";
import { translateLimit } from "../limits.js";
import { changeOrderStatus, getUserOrders } from "../orders.js";
import { refundCancelledOrder } from "../payments.js";
import {
    changeCustomerPoints, pointsChangeSchema, pointsSettingsSchema, savePointsSettings
} from "../points.js";
import { requireAdmin } from "../sessions.js";
import { saveSettings, settingsSchema } from "../settings.js";
import { translateSchema, translateTexts } from "../translate.js";

export const adminRouter = Router();

// Every route in this file is for the admin only
adminRouter.use(requireAdmin);


/* ==================== Read ==================== */

adminRouter.get("/dashboard", async function (req, res) {
    res.json(await getDashboardData());
});

adminRouter.get("/orders", async function (req, res) {
    res.json(await getOrdersList(validate(ordersListSchema, req.query)));
});

adminRouter.get("/customers", async function (req, res) {
    res.json(await getCustomersList(validate(customersListSchema, req.query)));
});

adminRouter.get("/customers/:id/orders", async function (req, res) {
    res.json({ orders: await getUserOrders(req.params.id) });
});

adminRouter.get("/numbers", async function (req, res) {
    res.json({ numbers: await getStoreNumbers(validate(numbersSchema, req.query)) });
});

adminRouter.get("/sales", async function (req, res) {
    res.json({ sales: await getSales(validate(salesSchema, req.query)) });
});

adminRouter.get("/product-sales", async function (req, res) {
    res.json({ products: await getProductSales() });
});

// To check a new host: this must be your own address (TRUST_PROXY) and country.
// Without the country, the assistant uses only the time zone of the customer.
adminRouter.get("/my-address", function (req, res) {
    res.json({ address: req.ip, country: req.get("CF-IPCountry") ?? null });
});

adminRouter.get("/audit-log", async function (req, res) {
    res.json(await getAuditLog(validate(auditLogSchema, req.query)));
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


/* ==================== Translate ==================== */

adminRouter.post("/translate", translateLimit, async function (req, res) {
    res.json({ texts: await translateTexts(validate(translateSchema, req.body)) });
});


// Both buttons share the free limit of Gemini
adminRouter.post("/describe", translateLimit, async function (req, res) {
    res.json({ description: await describeProduct(validate(describeSchema, req.body)) });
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
    status: z.enum(["Pending", "Processing", "Shipped", "Delivered", "Cancelled"]),
    // Needed to open a cancelled order again
    canReopen: z.boolean().default(false)
});

adminRouter.put("/orders/:orderNumber/status", async function (req, res) {

    const { orderNumber } = req.params;
    const { status, canReopen } = validate(statusSchema, req.body);

    const order = await changeOrderStatus(orderNumber, status, function (oldOrder, transaction) {
        return saveToAuditLog(transaction, req.user.id, "order.status", orderNumber, {
            status: { from: oldOrder.status, to: status }
        });
    }, canReopen);

    res.json({ order: await refundCancelledOrder(order) });
});


/* ==================== Points ==================== */

adminRouter.put("/points-settings", async function (req, res) {
    const settings = validate(pointsSettingsSchema, req.body);

    res.json({ pointsSettings: await savePointsSettings(req.user.id, settings) });
});

adminRouter.post("/customers/:id/points", async function (req, res) {
    const change = validate(pointsChangeSchema, req.body);

    res.json({ balance: await changeCustomerPoints(req.user.id, req.params.id, change) });
});


/* ==================== Messages and Settings ==================== */

adminRouter.post("/messages/read", async function (req, res) {
    await markMessagesAsRead(validate(readMessagesSchema, req.body).ids);
    res.status(204).end();
});

adminRouter.put("/settings", async function (req, res) {
    res.json({ settings: await saveSettings(req.user.id, validate(settingsSchema, req.body)) });
});
