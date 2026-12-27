import { Router } from "express";
import {
    allowAssistant, answerCustomer, chatSchema, confirmAssistant, confirmSchema, countMessage, giveMessageBack
} from "../assistant.js";
import { ApiError, createErrorAnswer, validate } from "../errors.js";
import { getRequestLanguage } from "../i18n.js";
import { requireCustomer } from "../sessions.js";

export const assistantRouter = Router();


assistantRouter.post("/assistant/confirm", requireCustomer, allowAssistant, async function (req, res) {
    validate(confirmSchema, req.body);
    await confirmAssistant(req.user.id);

    res.status(204).end();
});


/* ==================== Chat ==================== */

// Every part of the answer is one line: data: {"text":"..."}
assistantRouter.post("/assistant", requireCustomer, allowAssistant, async function (req, res) {

    const { messages } = validate(chatSchema, req.body);

    if (!req.user.assistantConfirmedAt) {
        throw new ApiError(403, "ASSISTANT_CONFIRM", "errors.assistantConfirm");
    }

    await countMessage(req.user.id);

    const answer = answerCustomer(messages, getRequestLanguage(req));
    const send = part => res.write(`data: ${JSON.stringify(part)}\n\n`);
    let part;

    // An error before the first word is a normal error
    try {
        part = await answer.next();
    } catch (error) {
        await giveMessageBack(req.user.id);
        throw error;
    }

    // The host must send every part at once, and not wait for the end
    res.set({ "Content-Type": "text/event-stream", "Cache-Control": "no-store, no-transform", "X-Accel-Buffering": "no" });

    try {
        // The customer can close the page before the end
        while (!part.done && !res.destroyed) {
            send(part.value);
            part = await answer.next();
        }
    } catch (error) {
        send(createErrorAnswer(error, req).answer);
    } finally {
        await answer.return();
    }

    res.end();
});
