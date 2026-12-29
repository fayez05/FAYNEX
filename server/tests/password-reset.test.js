import request from "supertest";
import { beforeEach, expect, test, vi } from "vitest";
import { app } from "../src/app.js";
import { db } from "../src/db.js";
import { sendResetLink } from "../src/password-reset.js";
import { createAdmin, createCustomer, customer, logIn } from "./customers.js";
import { emailService, sentEmails, waitForEmails } from "./outside-services.js";
import { resetDatabase } from "./reset-database.js";

beforeEach(resetDatabase);

const newPassword = "New-password-2";

const askForLink = email => request(app).post("/api/auth/forgot-password").send({ email });
const savePassword = (token, password = newPassword) =>
    request(app).post("/api/auth/reset-password").send({ token, password });

// The next link can be sent only after 5 minutes
const waitForNextLink = () =>
    db.passwordReset.updateMany({ data: { expiresAt: new Date(Date.now() + 24 * 60 * 1000) } });

// One email can ask 3 times in an hour, so every test has its own
async function getToken(email) {
    sentEmails.length = 0;
    await askForLink(email).expect(204);

    const [{ textContent }] = await waitForEmails();

    return /reset-password\.html#([\w-]+)/.exec(textContent)[1];
}


/* ==================== The Link ==================== */

test("the link changes the password once, and logs out everywhere", async function () {

    const email = "once@example.com";
    const browser = await createCustomer({ email });
    const token = await getToken(` ${email.toUpperCase()}`);

    expect(sentEmails[0]).toMatchObject({
        key: "test-key",
        sender: { name: "FAYNEX", email: "store@example.com" },
        to: [{ email, name: "Ahmad" }]
    });
    expect(sentEmails[0].htmlContent).toContain(`http://localhost:3000/pages/reset-password.html#${token}`);

    // The database cannot be used to make the link
    expect(JSON.stringify(await db.passwordReset.findMany())).not.toContain(token);

    // A wrong password does not use the link
    await savePassword(token, "short").expect(400);

    // Two clicks at the same moment
    const answers = await Promise.all([savePassword(token), savePassword(token)]);
    expect(answers.map(answer => answer.status).sort()).toEqual([204, 400]);

    await savePassword(token).expect(400);
    await browser.get("/api/account").expect(401);
    await request(app).post("/api/auth/login").send({ email, password: customer.password }).expect(401);
    await logIn({ email, password: newPassword });
});

test("the admin can use it too", async function () {
    await createAdmin();
    await savePassword(await getToken("admin@example.com")).expect(204);
    await logIn({ email: "admin@example.com", password: newPassword });
});

test("an old, replaced, or wrong link does not work", async function () {

    const email = "old@example.com";
    await createCustomer({ email });

    const firstToken = await getToken(email);
    await waitForNextLink();
    const secondToken = await getToken(email);

    for (const token of [firstToken, "wrong", "", undefined, { a: 1 }]) {
        const { body } = await savePassword(token).expect(400);
        expect(body.error.message).toMatch(/not valid anymore/);
    }

    const { expiresAt } = await db.passwordReset.findFirstOrThrow();
    expect(Math.round((expiresAt - Date.now()) / 60000)).toBe(30);

    await db.passwordReset.updateMany({ data: { expiresAt: new Date(Date.now() - 1000) } });
    await savePassword(secondToken).expect(400);
    await logIn({ email, password: customer.password });
});

test("changing the email or password stops a link that was sent before", async function () {

    const email = "change@example.com";
    const currentPassword = customer.password;
    const browser = await createCustomer({ email });

    const emailToken = await getToken(email);
    await browser.put("/api/account/email").send({ currentPassword, email: "changed@example.com" }).expect(200);
    await savePassword(emailToken).expect(400);

    const passwordToken = await getToken("changed@example.com");
    await browser.put("/api/account/password").send({ currentPassword, newPassword: "Another-password-3" }).expect(204);
    await savePassword(passwordToken).expect(400);
});


/* ==================== Who Has an Account ==================== */

test("the answer does not show who has an account", async function () {

    const email = "known@example.com";
    await createCustomer({ email });

    const known = await askForLink(email).expect(204);
    const unknown = await askForLink("unknown@example.com").expect(204);

    expect(known.text).toBe(unknown.text);
    expect(await waitForEmails()).toHaveLength(1);
    await askForLink("not an email").expect(400);
});

test("another person cannot stop the owner, or fill the inbox", async function () {

    const email = "victim@example.com";
    await createCustomer({ email });

    const token = await getToken(email);

    // Again at once: no second email, and the first link still works
    await askForLink(email).expect(204);
    await askForLink(email).expect(204);
    await askForLink(email).expect(429);
    expect(sentEmails).toHaveLength(1);

    // The owner has another address
    app.set("trust proxy", 1);

    try {
        await askForLink(email).set("X-Forwarded-For", "203.0.113.9").expect(204);
    } finally {
        app.set("trust proxy", 0);
    }

    await savePassword(token).expect(204);
});

test("requests at the same moment send one email, and its link works", async function () {

    const email = "together@example.com";
    await createCustomer({ email });

    sentEmails.length = 0;
    await Promise.all(Array.from({ length: 5 }, () => sendResetLink({ email })));

    expect(sentEmails).toHaveLength(1);

    await savePassword(/reset-password\.html#([\w-]+)/.exec(sentEmails[0].textContent)[1]).expect(204);
});

test("one email can ask 3 times, with or without an account", async function () {

    await createCustomer({ email: "many@example.com" });

    for (const email of ["many@example.com", "nobody@example.com"]) {
        for (let i = 0; i < 3; i++) {
            await askForLink(email).expect(204);
        }

        await askForLink(email).expect(429);
        // The same email, written in another way
        await askForLink(` ${email.toUpperCase()} `).expect(429);
    }
});


/* ==================== Problems With the Email ==================== */

test("a name cannot put HTML inside the email", async function () {

    const email = "html@example.com";
    await createCustomer({ email, firstName: '<img src=x onerror="a">' });
    await getToken(email);

    expect(sentEmails[0].htmlContent).toContain("&lt;img src=x onerror=&quot;a&quot;&gt;");
    expect(sentEmails[0].htmlContent).not.toContain("<img");
});

test("a problem with the email service is only in the log, without the address", async function () {

    const email = "problem@example.com";
    await createCustomer({ email });

    const log = vi.spyOn(console, "error").mockImplementation(function () {});

    try {
        for (const answer of [{ status: 401 }, new Error("No internet")]) {
            emailService.answer = answer;
            log.mockClear();
            await askForLink(email).expect(204);
            await vi.waitFor(() => expect(log).toHaveBeenCalledOnce());
            expect(log.mock.calls[0][0]).toMatch(/^Email not sent/);
            expect(log.mock.calls[0][0]).not.toContain(email);

            // The customer can ask again at once
            await vi.waitFor(async () => expect(await db.passwordReset.count()).toBe(0));
        }
    } finally {
        log.mockRestore();
    }
});
