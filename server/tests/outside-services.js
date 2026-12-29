/* ==================================================
   OUTSIDE SERVICES
   Takes the place of Brevo, Gemini, and PayTabs, so the tests
   never send a real email, question, or payment. vitest.config.js loads it
   before every test file.
================================================== */

import { beforeEach, vi } from "vitest";

// What the server sent to Brevo in this test
export const sentEmails = [];

// The first email of every account. Most tests create an account, and
// are not about it.
export const confirmEmails = [];

// Set an answer to test a problem, for example { status: 401 }
export const emailService = { answer: null };

// What the server asked Gemini in this test
export const questions = [];

// pieces: the parts of the answer. status: to test a problem.
export const gemini = { pieces: [], status: 200 };

function answerQuestion(url, options) {

    questions.push({ url, key: options.headers["x-goog-api-key"], ...JSON.parse(options.body) });

    if (gemini.status !== 200) {
        return Response.json({ error: { status: "PROBLEM" } }, { status: gemini.status });
    }

    const answers = gemini.pieces.map(text => ({ candidates: [{ content: { parts: [{ text }] } }] }));

    if (!url.includes("alt=sse")) {
        return Response.json(answers[0] ?? {});
    }

    // Cut in the middle of the letters and lines, like a real network
    const bytes = new TextEncoder().encode(answers.map(answer => `data: ${JSON.stringify(answer)}\r\n\r\n`).join(""));

    return new Response(new ReadableStream({
        start(controller) {
            for (let index = 0; index < bytes.length; index += 25) {
                controller.enqueue(bytes.slice(index, index + 25));
            }

            controller.close();
        }
    }));
}


/* ==================== PayTabs ==================== */

// transactions: what PayTabs has saved. isDown: to test a problem.
// isLate: a new transaction is not in the list of its cart yet.
export const paytabs = { requests: [], transactions: [], isDown: false, isLate: false, refundStatus: "A" };

const createTransaction = ({ tran_type, cart_id, cart_currency, cart_amount }, response_status) => ({
    tran_ref: `TST${paytabs.transactions.length + 1}`,
    tran_type, cart_id, cart_currency,
    // They answer with a text and three decimals
    cart_amount: Number(cart_amount).toFixed(3),
    payment_result: { response_status, response_message: "Test" }
});

// The customer writes a card on the page of the newest payment
export function payWithCard(status = "A", changes) {

    const page = paytabs.requests.findLast(({ tran_type }) => tran_type === "sale");

    paytabs.transactions.push({ ...createTransaction({ ...page, tran_type: "Sale" }, status), ...changes });

    return page.cart_id;
}

function answerPaytabs(url, options) {

    const data = JSON.parse(options.body);

    if (paytabs.isDown) {
        throw new Error("No internet");
    }

    if (options.headers.authorization !== "test-server-key" || data.profile_id !== 12345) {
        return Response.json({ code: 1, message: "Authentication failed" }, { status: 401 });
    }

    if (url.endsWith("/query")) {

        if (data.tran_ref) {
            const transaction = paytabs.transactions.find(({ tran_ref }) => tran_ref === data.tran_ref);

            return transaction ? Response.json(transaction) : Response.json({ code: 2 }, { status: 404 });
        }

        const found = paytabs.transactions.filter(({ cart_id }) => cart_id === data.cart_id && !paytabs.isLate);

        return found.length > 0 ? Response.json(found) : Response.json({ code: 2 }, { status: 404 });
    }

    paytabs.requests.push(data);

    if (data.tran_type === "refund") {
        const transaction = createTransaction({ ...data, tran_type: "Refund" }, paytabs.refundStatus);

        paytabs.transactions.push(transaction);
        return Response.json(transaction);
    }

    return Response.json({ tran_ref: `PAGE-${data.cart_id}`, redirect_url: `https://secure-jordan.paytabs.com/payment/page/${data.cart_id}` });
}


/* ==================== All Services ==================== */

vi.stubGlobal("fetch", async function (url, options) {

    if (url.startsWith("https://secure-jordan.paytabs.com/payment/")) {
        return answerPaytabs(url, options);
    }

    if (url.startsWith("https://generativelanguage.googleapis.com/v1beta/models/")) {
        return answerQuestion(url, options);
    }

    if (url !== "https://api.brevo.com/v3/smtp/email") {
        throw new Error(`The tests cannot open ${url}`);
    }

    const email = { ...JSON.parse(options.body), key: options.headers["api-key"] };

    if (email.textContent.includes("/pages/confirm-email.html#")) {
        confirmEmails.push(email);
        return Response.json({ messageId: "test" }, { status: 201 });
    }

    sentEmails.push(email);

    if (emailService.answer instanceof Error) {
        throw emailService.answer;
    }

    return Response.json({ messageId: "test" }, emailService.answer ?? { status: 201 });
});

beforeEach(function () {
    sentEmails.length = 0;
    confirmEmails.length = 0;
    emailService.answer = null;
    questions.length = 0;
    Object.assign(paytabs, { requests: [], transactions: [], isDown: false, isLate: false, refundStatus: "A" });
    Object.assign(gemini, { pieces: [], status: 200 });
});

// The emails are sent after the answer to the browser
export function waitForEmails(count = 1) {
    return vi.waitFor(function () {
        if (sentEmails.length !== count) {
            throw new Error(`${sentEmails.length} emails instead of ${count}`);
        }

        return sentEmails;
    });
}
