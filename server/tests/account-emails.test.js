import request from "supertest";
import { beforeEach, expect, test, vi } from "vitest";
import { app } from "../src/app.js";
import { isCommonPassword } from "../src/common-passwords.js";
import { db } from "../src/db.js";
import { createAdmin, createCustomer, customer, logIn } from "./customers.js";
import { confirmEmails, waitForEmails } from "./outside-services.js";
import { resetDatabase } from "./reset-database.js";

beforeEach(resetDatabase);

const currentPassword = customer.password;

const confirm = token => request(app).post("/api/auth/confirm-email").send({ token });
const isConfirmed = async browser => (await browser.get("/api/account").expect(200)).body.user.isEmailConfirmed;

async function getConfirmToken(count = 1) {
    await vi.waitFor(() => expect(confirmEmails).toHaveLength(count));

    return /confirm-email\.html#([\w-]+)/.exec(confirmEmails.at(-1).textContent)[1];
}


/* ==================== Confirm the Email ==================== */

test("a new customer confirms the email with the link", async function () {

    const browser = await createCustomer({ language: "ar" });
    const token = await getConfirmToken();

    expect(confirmEmails[0]).toMatchObject({ subject: "أكّد بريدك الإلكتروني", to: [{ email: customer.email }] });
    expect(JSON.stringify(await db.user.findMany())).not.toContain(token);

    // The account works before that too
    expect(await isConfirmed(browser)).toBe(false);

    for (const wrongToken of ["wrong", "", undefined, { a: 1 }]) {
        await confirm(wrongToken).expect(400);
    }

    await confirm(token).expect(204);
    expect(await isConfirmed(browser)).toBe(true);
    await confirm(token).expect(400);

    // Nothing to confirm anymore, so there is no new email
    await browser.post("/api/account/confirm-email").expect(204);
    expect(confirmEmails).toHaveLength(1);
});

test("the link can be sent again, and only the new one works", async function () {

    const browser = await createCustomer();
    const oldToken = await getConfirmToken();

    await request(app).post("/api/account/confirm-email").expect(401);
    await browser.post("/api/account/confirm-email").expect(204);

    const newToken = await getConfirmToken(2);

    await confirm(oldToken).expect(400);
    await confirm(newToken).expect(204);

    await browser.post("/api/account/confirm-email").expect(204);
    await browser.post("/api/account/confirm-email").expect(204);
    await browser.post("/api/account/confirm-email").expect(429);
});

test("the admin does not need to confirm", async function () {

    const admin = await createAdmin();
    expect(await isConfirmed(admin)).toBe(true);

    await admin.put("/api/account/email")
        .send({ currentPassword: "Test-admin-password", email: "boss@example.com" }).expect(200);
    expect(await isConfirmed(admin)).toBe(true);
    expect(confirmEmails).toHaveLength(0);
});


/* ==================== After a Change ==================== */

test("the old email knows about the change, and the new one is confirmed", async function () {

    const browser = await createCustomer();
    const oldToken = await getConfirmToken();
    await confirm(oldToken).expect(204);

    // The same email is not a change
    await browser.put("/api/account/email").send({ currentPassword, email: customer.email }).expect(200);
    expect(await isConfirmed(browser)).toBe(true);

    await browser.put("/api/account/email").send({ currentPassword, email: "new@example.com" }).expect(200);

    const [email] = await waitForEmails();
    expect(email).toMatchObject({ subject: "Your account email was changed", to: [{ email: customer.email }] });
    // The old inbox does not need to know the new address
    expect(email.textContent).not.toContain("new@example.com");

    expect(await isConfirmed(browser)).toBe(false);
    await confirm(await getConfirmToken(2)).expect(204);
    expect(confirmEmails[1].to[0].email).toBe("new@example.com");
});

test("a new password sends an email", async function () {

    const browser = await createCustomer();

    await browser.put("/api/account/password").send({ currentPassword: "wrong", newPassword: "New-password-2" }).expect(400);
    await browser.put("/api/account/password").send({ currentPassword, newPassword: "New-password-2" }).expect(204);

    const [email] = await waitForEmails();
    expect(email).toMatchObject({ subject: "Your password was changed", to: [{ email: customer.email }] });
    expect(email.textContent).not.toContain("New-password-2");
});


/* ==================== Common Passwords ==================== */

test("very common passwords are refused, but they still log in", async function () {

    for (const password of ["password", "12345678", "aaaaaaaa", "P@ssw0rd", "Password123!", "qwerty123", "abcabcabc", "87654321"]) {
        const { body } = await request(app).post("/api/auth/register").send({ ...customer, password }).expect(400);
        expect(body.error.message, password).toMatch(/very common/);
    }

    for (const password of ["Test-password-1", "my cat eats fish", "Zarqa-2041-x", "correcthorse9"]) {
        expect(isCommonPassword(password), password).toBe(false);
    }

    // An account from before
    await createCustomer();
    const { hashPassword } = await import("../src/passwords.js");
    await db.user.updateMany({ data: { passwordHash: await hashPassword("password") } });
    await logIn({ email: customer.email, password: "password" });
});


/* ==================== Newsletter ==================== */

test("the first email of the newsletter has a link to leave", async function () {

    await request(app).post("/api/subscribers").set("Accept-Language", "ar")
        .send({ email: "reader@example.com" }).expect(204);

    const [email] = await waitForEmails();
    const token = /leave-newsletter\.html#([\w-]+)/.exec(email.textContent)[1];

    expect(email).toMatchObject({ subject: "أهلًا بك في نشرة فاينكس البريدية", to: [{ email: "reader@example.com" }] });

    // The admin sees who is subscribed, not the links
    const admin = await createAdmin();
    const { text } = await admin.get("/api/admin/dashboard").expect(200);
    expect(text).toContain("reader@example.com");
    expect(text).not.toContain(token);

    const leave = value => request(app).post("/api/subscribers/leave").send({ token: value });

    await leave("wrong").expect(400);
    await leave(undefined).expect(400);
    await leave(token).expect(204);
    await leave(token).expect(400);
    expect(await db.subscriber.count()).toBe(0);
});
