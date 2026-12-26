import { Router } from "express";
import {
    cartSchema, changeCart, changeWishlist, getCart, getWishlist, mergeCart, wishlistSchema
} from "../cart.js";
import { validate } from "../errors.js";
import { requireCustomer } from "../sessions.js";

export const cartRouter = Router();


/* ==================== Cart ==================== */

cartRouter.get("/cart", requireCustomer, async function (req, res) {
    res.json({ items: await getCart(req.user.id) });
});

cartRouter.patch("/cart", requireCustomer, async function (req, res) {
    const { items } = validate(cartSchema, req.body);

    res.json({ items: await changeCart(req.user.id, items) });
});

cartRouter.post("/cart/merge", requireCustomer, async function (req, res) {
    const { items } = validate(cartSchema, req.body);

    res.json({ items: await mergeCart(req.user.id, items) });
});


/* ==================== Wishlist ==================== */

cartRouter.get("/wishlist", requireCustomer, async function (req, res) {
    res.json({ products: await getWishlist(req.user.id) });
});

cartRouter.patch("/wishlist", requireCustomer, async function (req, res) {
    const { products } = validate(wishlistSchema, req.body);

    res.json({ products: await changeWishlist(req.user.id, products) });
});
