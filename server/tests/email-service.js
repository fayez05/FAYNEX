/* ==================================================
   EMAIL SERVICE
   Takes the place of Brevo, so the tests never send a
   real email. vitest.config.js loads it before every test file.
================================================== */

import { beforeEach, vi } from "vitest";

// What the server sent to Brevo in this test
export const sentEmails = [];

// Set an answer to test a problem, for example { status: 401 }
export const emailService = { answer: null };

vi.stubGlobal("fetch", async function (url, options) {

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
