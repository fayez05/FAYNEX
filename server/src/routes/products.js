import { Router } from "express";
import { getCategories } from "../categories.js";
import { getProduct, getProducts } from "../products.js";

export const productsRouter = Router();

productsRouter.get("/products", async function (req, res) {
    res.json({ products: await getProducts() });
});

productsRouter.get("/products/:id", async function (req, res) {
    res.json({ product: await getProduct(req.params.id) });
});

productsRouter.get("/categories", async function (req, res) {
    res.json({ categories: await getCategories() });
});
