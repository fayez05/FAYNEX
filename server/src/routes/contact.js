import { Router } from "express";
import { messageSchema, saveMessage, saveSubscriber, subscriberSchema } from "../contact.js";
import { validate } from "../errors.js";
import { contactLimit } from "../limits.js";

export const contactRouter = Router();

contactRouter.post("/messages", contactLimit, async function (req, res) {
    await saveMessage(validate(messageSchema, req.body));
    res.status(204).end();
});

contactRouter.post("/subscribers", contactLimit, async function (req, res) {
    await saveSubscriber(validate(subscriberSchema, req.body).email);
    res.status(204).end();
});
