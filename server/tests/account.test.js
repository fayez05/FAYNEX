import request from "supertest";
import { beforeEach, expect, test } from "vitest";
import { app } from "../src/app.js";
import { db } from "../src/db.js";
import { hashPassword } from "../src/passwords.js";
import { createAdmin, createCustomer, customer, logIn } from "./customers.js";
import { resetDatabase } from "./reset-database.js";

beforeEach(resetDatabase);


/* ==================== Register ==================== */

test("creates an account, and never sends or saves the password", async function () {

    const { body } = await request(app).post("/api/auth/register")
        .send({ ...customer, email: " TEST@Example.com " }).expect(201);

    expect(body.user).toMatchObject({ firstName: "Ahmad", email: "test@example.com", isAdmin: false });
    expect(JSON.stringify(body)).not.toMatch(/password/i);

    const user = await db.user.findUniqueOrThrow({ where: { email: "test@example.com" } });

    expect(user.passwordHash).not.toContain(customer.password);
});

test("equal passwords have different hashes", async function () {

    await createCustomer();
    await createCustomer({ email: "second@example.com" });

    const [first, second] = await db.user.findMany();

    expect(first.passwordHash).not.toBe(second.passwordHash);
});

test("one email has one account", async function () {

    await createCustomer();

    const { body } = await request(app).post("/api/auth/register")
        .send({ ...customer, email: "TEST@example.com" }).expect(409);

    expect(body.error.code).toBe("EMAIL_USED");
});

test("refuses wrong data and says which field is wrong", async function () {

    const { body } = await request(app).post("/api/auth/register")
        .send({ ...customer, phone: "123", password: "short" }).expect(400);

    expect(body.error.code).toBe("INVALID_DATA");
    expect(Object.keys(body.error.fields).sort()).toEqual(["password", "phone"]);
});

test("nobody can register as an admin", async function () {

    await createCustomer({ role: "Admin", isAdmin: true });

    expect((await db.user.findFirstOrThrow()).role).toBe("Customer");
});


/* ==================== Log In and Out ==================== */

test("a customer logs in from two browsers and logs out from one", async function () {

    const phone = await createCustomer();
    const laptop = await logIn();

    await phone.get("/api/account").expect(200);
    await phone.post("/api/auth/logout").expect(204);
    await phone.get("/api/account").expect(401);
    await laptop.get("/api/account").expect(200);
});

test("only Remember me keeps the login after the browser closes", async function () {
    await createCustomer();

    async function getLogin(remember) {
        const response = await request(app).post("/api/auth/login")
            .send({ email: customer.email, password: customer.password, remember }).expect(200);
        const { expiresAt } = await db.session.findFirstOrThrow({ orderBy: { expiresAt: "desc" } });

        return {
            cookie: response.headers["set-cookie"].at(-1),
            days: Math.round((expiresAt - Date.now()) / (24 * 60 * 60 * 1000))
        };
    }

    const short = await getLogin(false);
    expect(short.cookie).not.toMatch(/Expires|Max-Age/);
    expect(short.days).toBe(1);

    const remembered = await getLogin(true);
    expect(remembered.cookie).toMatch(/Expires/);
    expect(remembered.days).toBe(30);
});

test("spaces around a password do not matter, but spaces inside it do", async function () {
    await createCustomer({ password: "  Test password 1 " });

    const logInWith = password => request(app).post("/api/auth/login").send({ email: customer.email, password });

    await logInWith("Test password 1").expect(200);
    await logInWith(" Test password 1  ").expect(200);
    await logInWith("Testpassword1").expect(401);

    await request(app).post("/api/auth/register")
        .send({ ...customer, email: "short@example.com", password: "  short  " }).expect(400);

    // A password that was saved with its spaces before this rule
    await db.user.updateMany({ data: { passwordHash: await hashPassword(" old password ") } });
    await logInWith(" old password ").expect(200);
    await logInWith("old password").expect(401);
});

test("a wrong password and an unknown email get the same answer", async function () {

    await createCustomer();

    const wrongPassword = await request(app).post("/api/auth/login")
        .send({ email: customer.email, password: "wrong-password" }).expect(401);
    const unknownEmail = await request(app).post("/api/auth/login")
        .send({ email: "nobody@example.com", password: "wrong-password" }).expect(401);

    expect(wrongPassword.body).toEqual(unknownEmail.body);
    expect(wrongPassword.headers["set-cookie"]).toBeUndefined();
});

test("stops after 10 wrong passwords", async function () {

    const wrongLogin = { email: "limit@example.com", password: "wrong-password" };

    for (let i = 0; i < 10; i++) {
        await request(app).post("/api/auth/login").send(wrongLogin).expect(401);
    }

    const { body } = await request(app).post("/api/auth/login").send(wrongLogin).expect(429);

    expect(body.error.code).toBe("TOO_MANY_REQUESTS");
});

test("stops one address that tries many emails", async function () {

    // An address of its own, so the other tests are not stopped
    app.set("trust proxy", 1);

    const tryEmail = number => request(app).post("/api/auth/login")
        .set("X-Forwarded-For", "203.0.113.7")
        .send({ email: `person${number}@example.com`, password: "wrong-password" });

    try {
        for (let i = 0; i < 30; i++) {
            await tryEmail(i).expect(401);
        }

        await tryEmail(31).expect(429);
    } finally {
        app.set("trust proxy", 0);
    }
});

test("the cookie is protected, and the database has only its hash", async function () {

    await createCustomer();

    const response = await request(app).post("/api/auth/login").send(customer).expect(200);
    const cookie = response.headers["set-cookie"].at(-1);

    expect(cookie).toMatch(/HttpOnly/);
    expect(cookie).toMatch(/SameSite=Lax/);

    const token = /faynex_session=([^;]+)/.exec(cookie)[1];
    const sessions = await db.session.findMany();

    expect(sessions.map(session => session.tokenHash)).not.toContain(token);
});

test("an old session does not work", async function () {

    const browser = await createCustomer();

    await db.session.updateMany({ data: { expiresAt: new Date(Date.now() - 1000) } });
    await browser.get("/api/account").expect(401);
});

test("a phone number can have spaces and Arabic digits", async function () {

    const browser = await createCustomer({ phone: "٠٧٩ ١٢٣ ٤٥٦٧" });
    const save = phone => browser.put("/api/account").send({ firstName: "Ahmad", lastName: "Test", phone });

    expect((await browser.get("/api/account")).body.user.phone).toBe("0791234567");
    expect((await save("00962 79-123-4567").expect(200)).body.user.phone).toBe("+962791234567");
    await save("079 123 456").expect(400);
});

test("a name that is too long gets the right message", async function () {

    const browser = await createCustomer();
    const { body } = await browser.put("/api/account")
        .send({ firstName: "a".repeat(101), lastName: "Test", phone: "0791234567" }).expect(400);

    expect(JSON.stringify(body.error)).toContain("Please write less than 100 characters.");
});

test("refuses changes that come from another website", async function () {

    const browser = await createCustomer();

    await browser.post("/api/auth/logout").set("Sec-Fetch-Site", "cross-site").expect(403);
    // Old browsers send only the address of the website
    await browser.post("/api/auth/logout").set("Origin", "https://example.com").expect(403);
    await browser.post("/api/auth/logout").set("Origin", "null").expect(403);
    await browser.get("/api/account").expect(200);

    await browser.post("/api/auth/logout")
        .set("Host", "store.example.com").set("Origin", "https://store.example.com").expect(204);
});


/* ==================== Edit the Account ==================== */

test("a customer edits the profile", async function () {

    const browser = await createCustomer();
    const { password, ...profile } = customer;

    await browser.put("/api/account").send({ ...profile, firstName: "Omar", role: "Admin" }).expect(200);

    const { body } = await browser.get("/api/account").expect(200);

    expect(password).toBeTruthy();
    expect(body.user).toMatchObject({ firstName: "Omar", isAdmin: false });
});

test("the main language is saved with the account", async function () {

    const browser = await createCustomer({ language: "ar" });
    const { body } = await browser.get("/api/account").expect(200);
    expect(body.user.language).toBe("ar");

    // Another change does not touch it
    await browser.put("/api/account").send({ ...customer, language: "en" }).expect(200);
    expect((await db.user.findFirstOrThrow()).language).toBe("ar");

    await browser.put("/api/account/language").send({ language: "xx" }).expect(400);
    await browser.put("/api/account/language").send({ language: "en" }).expect(200);
    expect((await db.user.findFirstOrThrow()).language).toBe("en");

    await request(app).put("/api/account/language").send({ language: "en" }).expect(401);
    await createCustomer({ email: "wrong@example.com", language: undefined });
    await request(app).post("/api/auth/register")
        .send({ ...customer, email: "other@example.com", language: "<b>" }).expect(400);
});

test("changing the email needs the password and an unused email", async function () {

    const browser = await createCustomer();
    const laptop = await logIn();
    const currentPassword = customer.password;

    await createCustomer({ email: "second@example.com" });

    const changeEmail = data => browser.put("/api/account/email").send(data);

    await changeEmail({ email: "new@example.com" }).expect(400);
    await changeEmail({ email: "new@example.com", currentPassword: "wrong-password" }).expect(400);
    await changeEmail({ email: "SECOND@example.com", currentPassword }).expect(409);

    // The profile form cannot change it
    await browser.put("/api/account").send({ ...customer, email: "new@example.com" }).expect(200);
    await laptop.get("/api/account").expect(200);

    const { body } = await changeEmail({ email: " New@example.com", currentPassword }).expect(200);
    expect(body.user.email).toBe("new@example.com");

    await laptop.get("/api/account").expect(401);
    await logIn({ email: "new@example.com", password: customer.password });
});

test("an account has one picture at most", async function () {

    const browser = await createCustomer();
    const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]);
    const upload = data => browser.put("/api/account/image").set("Content-Type", "image/jpeg").send(data);

    await upload(Buffer.from("<svg onload=alert(1)>")).expect(400);
    await upload(Buffer.alloc(400 * 1024, 1)).expect(413);
    await browser.put("/api/account/image").send({ image: "x" }).expect(400);
    await request(app).put("/api/account/image").set("Content-Type", "image/jpeg").send(jpeg).expect(401);

    // Also when many are sent at the same moment
    const answers = await Promise.all([1, 2, 3, 4].map(() => upload(jpeg).expect(200)));
    const paths = answers.map(answer => answer.body.user.image);

    expect(new Set(paths).size).toBe(4);
    expect(await db.image.count()).toBe(1);

    const { body } = await browser.get("/api/account").expect(200);
    await request(app).get(body.user.image).expect(200).expect("Content-Type", /image\/jpeg/);

    const { body: removed } = await browser.delete("/api/account/image").expect(200);
    expect(removed.user.image).toBe("");
    expect(await db.image.count()).toBe(0);
});

test("changing the password logs out the other browsers", async function () {

    const phone = await createCustomer();
    const laptop = await logIn();
    const newPassword = "New-password-2";

    await phone.put("/api/account/password")
        .send({ currentPassword: "wrong-password", newPassword }).expect(400);
    await phone.put("/api/account/password")
        .send({ currentPassword: customer.password, newPassword }).expect(204);

    await phone.get("/api/account").expect(200);
    await laptop.get("/api/account").expect(401);
    await request(app).post("/api/auth/login").send(customer).expect(401);
    await logIn({ email: customer.email, password: newPassword });
});

test("guests have no account page", async function () {
    await request(app).get("/api/account").expect(401);
    await request(app).put("/api/account").send(customer).expect(401);
});


/* ==================== Delete the Account ==================== */

test("deleting the account keeps finished orders without personal data", async function () {

    const browser = await createCustomer();
    const { id } = await db.user.findFirstOrThrow();
    const password = customer.password;
    const deleteAccount = data => browser.post("/api/account/delete").send(data);

    await browser.put("/api/account/image").set("Content-Type", "image/jpeg")
        .send(Buffer.from([0xff, 0xd8, 0xff, 1])).expect(200);
    await db.wishlistItem.create({ data: { userId: id, productId: "playstation-6" } });
    await db.review.create({
        data: { userId: id, productId: "playstation-6", rating: 5, comment: "Good", verified: true }
    });

    const order = await db.order.create({
        data: {
            userId: id, status: "Shipped", paymentMethod: "CashOnDelivery",
            firstName: "Ahmad", lastName: "Test", email: customer.email, phone: customer.phone,
            country: "Jordan", governorate: "Amman", streetAddress: "Secret street", apartment: "Floor 7", zipCode: "11118",
            subtotal: 100, discount: 0, shipping: 0, tax: 13.79, total: 100
        }
    });

    await deleteAccount({ password: "wrong-password" }).expect(400);

    const { body: refused } = await deleteAccount({ password }).expect(409);
    expect(refused.error.code).toBe("OPEN_ORDERS");

    await db.order.update({ where: { id: order.id }, data: { status: "Delivered" } });
    await deleteAccount({ password }).expect(204);
    await browser.get("/api/account").expect(401);

    const admin = await createAdmin();
    const { body } = await admin.get("/api/admin/orders").expect(200);

    expect((await admin.get("/api/admin/customers").expect(200)).body.customers).toEqual([]);
    expect(body.orders).toMatchObject([{ userId: null, total: 100, tax: 13.79, status: "Delivered" }]);
    expect(JSON.stringify(body.orders)).not.toMatch(/Ahmad|test@example|079|Secret|Floor 7|11118/);
    expect(await db.review.count()).toBe(0);
    expect(await db.wishlistItem.count()).toBe(0);
    expect(await db.image.count()).toBe(0);

    // The email is free again, and the new account does not see the old order
    const second = await createCustomer();
    expect((await second.get("/api/orders").expect(200)).body.orders).toEqual([]);
});

test("the admin account cannot be deleted", async function () {
    const admin = await createAdmin();

    await admin.post("/api/account/delete").send({ password: "Test-admin-password" }).expect(403);
    await request(app).post("/api/account/delete").send({ password: "x" }).expect(401);
});
