import { globSync, readFileSync } from "node:fs";
import request from "supertest";
import { beforeEach, expect, test } from "vitest";
import { app } from "../src/app.js";
import { LANGUAGES, t } from "../src/i18n.js";
import { createAdmin, createCustomer, customer } from "./customers.js";
import { waitForEmails } from "./outside-services.js";
import { resetDatabase } from "./reset-database.js";

beforeEach(resetDatabase);

const getNames = language => Object.keys(LANGUAGES[language].texts)
    .map(name => name.replace(/_(one|two|few|many|other)$/, ""));

test("every text of the server has a name in both languages", function () {

    const names = new Set(getNames("en"));

    expect(new Set(getNames("ar"))).toEqual(names);

    const code = globSync(["src/*.js", "src/routes/*.js"]).map(file => readFileSync(file, "utf8")).join("\n");
    const usedNames = new Set([...code.matchAll(/"((?:errors|emails)\.\w+)"/g)].map(match => match[1]));

    for (const name of names) {
        expect(name.startsWith("status") || usedNames.has(name), name).toBe(true);
    }

    for (const name of usedNames) {
        expect(names.has(name), name).toBe(true);
    }
});

test("the errors have the language of the request", async function () {

    const answers = {
        ar: { phone: "يرجى إدخال رقم هاتف أردني صحيح.", type: "البيانات غير صحيحة." },
        en: { phone: "Please enter a valid Jordanian phone number.", type: "The data is not valid." }
    };

    const browser = await createCustomer({ email: "other@example.com" });

    for (const [language, { phone, type }] of Object.entries(answers)) {

        const register = changes => request(app).post("/api/auth/register")
            .set("Accept-Language", language).send({ ...customer, ...changes }).expect(400);

        const { error } = (await register({ phone: "123" })).body;
        expect(error).toMatchObject({ code: "INVALID_DATA", message: phone, fields: { phone: [phone] } });

        // Zod has only an English text for this
                const order = await browser.post("/api/orders").set("Accept-Language", language).send({
            customer, shippingAddress: { country: "Egypt", governorate: "Amman", streetAddress: "Street 1" },
            paymentMethod: "Card", expectedTotal: 1
        }).expect(400);

        expect(order.body.error.message).toBe(type);
    }

    const { body } = await request(app).post("/api/messages").set("Accept-Language", "ar")
        .send({ name: "a".repeat(5000), email: "a@example.com", subject: "a", message: "a" }).expect(400);

    expect(body.error.message).toMatch(/^يرجى كتابة أقل من \d+ حرف\.$/);
});

test("the number of coupon uses has the right Arabic form", function () {
    expect([1, 2, 5, 20].map(count => t("ar", "errors.usedCoupon", { count }))).toEqual([
        "لقد استخدمت هذا الكوبون من قبل.",
        "لقد استخدمت هذا الكوبون مرتين من قبل.",
        "لقد استخدمت هذا الكوبون 5 مرات من قبل.",
        "لقد استخدمت هذا الكوبون 20 مرة من قبل."
    ]);
});

test("the emails have the main language of the account", async function () {

    const browser = await createCustomer({ language: "ar" });
    const admin = await createAdmin();

    await browser.patch("/api/cart").send({
        items: [{ id: "iphone-17-pro-max", color: "Blue", option: "256GB", quantity: 1 }]
    }).expect(200);

    // The page was in English when the customer ordered
    await browser.post("/api/orders").set("Accept-Language", "en").send({
        customer,
        shippingAddress: { country: "Jordan", governorate: "Amman", streetAddress: "Street 1" },
        paymentMethod: "CashOnDelivery",
        expectedTotal: 1274.84
    }).expect(201);

    // The admin gets the new order too
    await waitForEmails(2);
    await admin.put("/api/admin/orders/FYN-1/status").send({ status: "Shipped" }).expect(200);
    await waitForEmails(3);
    await request(app).post("/api/auth/forgot-password").send({ email: customer.email });

    const [order, status, reset] = (await waitForEmails(4)).filter(({ to }) => to[0].email === customer.email);

    expect(order).toMatchObject({ subject: "استلمنا طلبك FYN-1", sender: { name: "فاينكس" } });
    expect(order.textContent).toContain("المجموع مع الضريبة: 1,274.84 د.أ");
    expect(order.htmlContent).toContain('<html lang="ar" dir="rtl">');
    expect(status.subject).toBe("الطلب FYN-1: تم الشحن");
    expect(status.textContent).toContain("طلبك في الطريق إليك.");
    expect(reset.subject).toBe("إعادة تعيين كلمة المرور في فاينكس");
});
