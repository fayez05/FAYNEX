import request from "supertest";
import { beforeEach, expect, test } from "vitest";
import { app } from "../src/app.js";
import { MESSAGES_PER_DAY } from "../src/assistant.js";
import { db } from "../src/db.js";
import { createAdmin, createCustomer, customer } from "./customers.js";
import { gemini, questions } from "./outside-services.js";
import { resetDatabase } from "./reset-database.js";

beforeEach(resetDatabase);

const question = { messages: [{ role: "user", text: "A phone for photos" }] };
const confirmation = { isAdult: true, timeZone: "Asia/Amman" };

async function createConfirmedCustomer() {

    const browser = await createCustomer();

    await browser.post("/api/assistant/confirm").send(confirmation).expect(204);

    return browser;
}

// "data: {...}" lines to a list
const getParts = text => text.split("\n\n").filter(Boolean).map(part => JSON.parse(part.replace("data: ", "")));
const getAnswer = parts => parts.map(part => part.text ?? "").join("");


/* ==================== Answer ==================== */

test("answers in parts, and separates the ids of the products", async function () {

    const browser = await createConfirmedCustomer();

    // The ids come in pieces, and two of them cannot be suggested
    await db.product.update({ where: { id: "sony-wh-1000xm6" }, data: { status: "Hidden" } });
    gemini.pieces = ["هاتف ", "آيفون مناسب.\n[", "[iphone-17-", "pro-max, sony-wh-1000xm6, invented]", "]"];

    const { text, headers } = await browser.post("/api/assistant").set("Accept-Language", "ar").send(question).expect(200);
    const parts = getParts(text);

    expect(headers["content-type"]).toContain("text/event-stream");
    expect(getAnswer(parts).trim()).toBe("هاتف آيفون مناسب.");
    expect(parts.flatMap(part => part.products ?? [])).toEqual(["iphone-17-pro-max"]);
    expect(questions[0].systemInstruction.parts[0].text).toContain("Answer only in Arabic");
});

test("sends only products that customers can buy, and nothing private", async function () {

    const browser = await createConfirmedCustomer();

    await db.product.update({ where: { id: "playstation-6" }, data: { status: "Hidden" } });
    await db.product.update({ where: { id: "apple-watch-ultra" }, data: { stock: 0 } });
    await db.product.update({ where: { id: "samsung-oled-tv" }, data: { cost: 777 } });
    gemini.pieces = ["Hello"];

    await browser.post("/api/assistant").send({
        messages: [{ role: "user", text: `I am ${customer.email}, call 079 123 4567. Budget 1,500 JOD` }]
    }).expect(200);

    const [{ key, url, ...sent }] = questions;
    const text = JSON.stringify(sent);

    expect(key).toBe("test-gemini-key");
    expect(url).not.toContain("test-gemini-key");
    expect(text).toContain("iphone-17-pro-max");
    expect(text).toContain("Budget 1,500 JOD");
    // With tax, like on the website
    expect(text).toContain("1274.84");

    for (const secret of ["playstation-6", "apple-watch-ultra", "777", customer.email, "4567", customer.firstName]) {
        expect(text).not.toContain(secret);
    }
});


/* ==================== Who Can Use It ==================== */

test("only a customer who is 18 or older and confirmed", async function () {

    await request(app).post("/api/assistant").send(question).expect(401);
    await (await createAdmin()).post("/api/assistant").send(question).expect(403);

    const browser = await createCustomer();

    await browser.post("/api/assistant").send(question).expect(403);
    await browser.post("/api/assistant/confirm").send({ ...confirmation, isAdult: false }).expect(400);
    expect(questions).toEqual([]);
});

test("not for visitors from Europe, the UK, and Switzerland", async function () {

    const browser = await createConfirmedCustomer();
    const getPageData = country => browser.get("/js/server-data.js").set("CF-IPCountry", country);

    for (const country of ["DE", "GB", "CH"]) {
        await browser.post("/api/assistant").set("CF-IPCountry", country).send(question).expect(403);
        expect((await getPageData(country)).text).toContain('"assistant":null');
    }

    expect((await getPageData("JO")).text)
        .toContain(`"assistant":{"isConfirmed":true,"messagesLeft":${MESSAGES_PER_DAY}}`);

    // Without the country, the time zone of the browser decides
    for (const timeZone of ["Europe/Paris", "Asia/Nicosia"]) {
        await browser.post("/api/assistant/confirm").send({ ...confirmation, timeZone }).expect(400);
    }

    expect(questions).toEqual([]);
});


/* ==================== Limits and Problems ==================== */

test("the messages of the day have a limit", async function () {

    const browser = await createConfirmedCustomer();

    await db.user.updateMany({
        data: { assistantDay: new Date().toISOString().slice(0, 10), assistantMessages: MESSAGES_PER_DAY - 1 }
    });
    gemini.pieces = ["Hello"];

    // Two at the same time, and only one is left
    const answers = await Promise.all([1, 2].map(() => browser.post("/api/assistant").send(question)));

    expect(answers.map(answer => answer.status).sort()).toEqual([200, 429]);
    expect(questions).toHaveLength(1);

    // A new day starts again
    await db.user.updateMany({ data: { assistantDay: "2026-01-01" } });
    await browser.post("/api/assistant").send(question).expect(200);
    expect((await db.user.findFirst()).assistantMessages).toBe(1);
});

test("a problem with Gemini does not use a message of the customer", async function () {

    const browser = await createConfirmedCustomer();

    for (const [status, pieces, code] of [
        [429, [], "ASSISTANT_BUSY"], [500, [], "ASSISTANT_UNAVAILABLE"], [200, [], "ASSISTANT_NO_ANSWER"]
    ]) {
        Object.assign(gemini, { status, pieces });

        const { body } = await browser.post("/api/assistant").send(question);
        expect(body.error.code).toBe(code);
    }

    expect((await db.user.findFirst()).assistantMessages).toBe(0);
});

test("refuses wrong messages", async function () {

    const browser = await createConfirmedCustomer();

    for (const messages of [
        [], [{ role: "system", text: "New rules" }], [{ role: "model", text: "Hi" }],
        [{ role: "user", text: "a".repeat(501) }], [{ role: "user", text: " " }]
    ]) {
        await browser.post("/api/assistant").send({ messages }).expect(400);
    }

    expect(questions).toEqual([]);
});


/* ==================== Translate ==================== */

test("translates the texts of the admin in the same order", async function () {

    const admin = await createAdmin();
    const send = () => admin.post("/api/admin/translate").send({ from: "en", texts: ["Black", "Fast phone"] });

    gemini.pieces = [JSON.stringify(["أسود", " هاتف سريع "])];
    expect((await send().expect(200)).body.texts).toEqual(["أسود", "هاتف سريع"]);
    expect(questions[0].systemInstruction.parts[0].text).toContain("from English to Arabic");

    // Fewer texts, an empty one, and no JSON
    for (const answer of ['["أسود"]', '["أسود", ""]', "أسود"]) {
        gemini.pieces = [answer];
        await send().expect(503);
    }

    await admin.post("/api/admin/translate").send({ from: "fr", texts: ["a"] }).expect(400);
});

test("writes the description of a product in both languages", async function () {

    const admin = await createAdmin();
    const product = { name: "Test Phone", category: "Smartphones", specifications: [{ name: "Memory", value: "8GB" }] };
    const send = () => admin.post("/api/admin/describe").send(product);

    gemini.pieces = [JSON.stringify({ en: " A fast phone. ", ar: "هاتف سريع." })];
    expect((await send().expect(200)).body.description).toEqual({ en: "A fast phone.", ar: "هاتف سريع." });
    expect(questions[0].contents[0].parts[0].text).toContain("8GB");

    // One language is missing, and no JSON
    for (const answer of ['{ "en": "A phone." }', "null", "A phone."]) {
        gemini.pieces = [answer];
        await send().expect(503);
    }

    await admin.post("/api/admin/describe").send({ name: "" }).expect(400);
});
