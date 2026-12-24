import { Router } from "express";
import {
    cartSchema, getCart, getWishlist, mergeCart, saveCart, saveWishlist, wishlistSchema
} from "../cart.js";
import { validate } from "../errors.js";
import { requireUser } from "../sessions.js";

export const cartRouter = Router();


/* ==================== Cart ==================== */

cartRouter.get("/cart", requireUser, async function (req, res) {
    res.json({ items: await getCart(req.user.id) });
});

cartRouter.put("/cart", requireUser, async function (req, res) {
    const { items } = validate(cartSchema, req.body);

    res.json({ items: await saveCart(req.user.id, items) });
});

cartRouter.post("/cart/merge", requireUser, async function (req, res) {
    const { items } = validate(cartSchema, req.body);

    res.json({ items: await mergeCart(req.user.id, items) });
});


/* ==================== Wishlist ==================== */

cartRouter.get("/wishlist", requireUser, async function (req, res) {
    res.json({ products: await getWishlist(req.user.id) });
});

cartRouter.put("/wishlist", requireUser, async function (req, res) {
    const { productIds } = validate(wishlistSchema, req.body);

    res.json({ products: await saveWishlist(req.user.id, productIds) });
});
