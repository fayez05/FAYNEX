import { Router } from "express";
import {
    leaveNewsletter, leaveSchema, messageSchema, saveMessage, saveSubscriber, subscriberSchema
} from "../contact.js";
import { validate } from "../errors.js";
import { getRequestLanguage } from "../i18n.js";
import { contactLimit } from "../limits.js";

export const contactRouter = Router();

contactRouter.post("/messages", contactLimit, async function (req, res) {
    await saveMessage(validate(messageSchema, req.body));
    res.status(204).end();
});

contactRouter.post("/subscribers", contactLimit, async function (req, res) {
    await saveSubscriber(validate(subscriberSchema, req.body).email, getRequestLanguage(req));
    res.status(204).end();
});

// From the link in the email
contactRouter.post("/subscribers/leave", contactLimit, async function (req, res) {
    await leaveNewsletter(validate(leaveSchema, req.body));
    res.status(204).end();
});
