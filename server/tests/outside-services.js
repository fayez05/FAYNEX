/* ==================================================
   OUTSIDE SERVICES
   Takes the place of Brevo and Gemini, so the tests never
   send a real email or question. vitest.config.js loads it
   before every test file.
================================================== */

import { beforeEach, vi } from "vitest";

// What the server sent to Brevo in this test
export const sentEmails = [];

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

vi.stubGlobal("fetch", async function (url, options) {

    if (url.startsWith("https://generativelanguage.googleapis.com/v1beta/models/")) {
        return answerQuestion(url, options);
    }

    if (url !== "https://api.brevo.com/v3/smtp/email") {
        throw new Error(`The tests cannot open ${url}`);
    }

    sentEmails.push({ ...JSON.parse(options.body), key: options.headers["api-key"] });

    if (emailService.answer instanceof Error) {
        throw emailService.answer;
    }

    return Response.json({ messageId: "test" }, emailService.answer ?? { status: 201 });
});

beforeEach(function () {
    sentEmails.length = 0;
    emailService.answer = null;
    questions.length = 0;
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
