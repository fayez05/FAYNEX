import { beforeEach, expect, test, vi } from "vitest";
import { db } from "../src/db.js";
import { createAdmin, createCustomer, customer } from "./customers.js";
import { emailService, sentEmails, waitForEmails } from "./outside-services.js";
import { resetDatabase } from "./reset-database.js";

beforeEach(resetDatabase);

async function placeOrder(browser, changes) {

    await browser.patch("/api/cart").send({
        items: [{ id: "iphone-17-pro-max", color: "Blue", option: "256GB", quantity: 2 }]
    }).expect(200);

    const { body } = await browser.post("/api/orders").send({
        customer,
        shippingAddress: { country: "Jordan", governorate: "Amman", streetAddress: "Street 1" },
        paymentMethod: "CashOnDelivery",
        expectedTotal: 2549.68,
        ...changes
    });

    return body.order;
}

const changeStatus = (admin, status) =>
    admin.put("/api/admin/orders/FYN-1/status").send({ status }).expect(200);


test("a new order sends its products and total to the account", async function () {

    const browser = await createCustomer();

    // Another email in the form must not get emails from the store
    await placeOrder(browser, {
        customer: { ...customer, email: "stranger@example.com" }, coupon: "FAYNEX10", expectedTotal: 2294.71
    });

    const [email] = await waitForEmails();

    expect(email.to).toEqual([{ email: customer.email, name: "Ahmad" }]);
    expect(email.subject).toBe("We received your order FYN-1");
    expect(email.textContent).toContain("2 × iPhone 17 Pro Max (Blue / 256GB): 2,549.68 JOD");
    expect(email.textContent).toContain("Discount: -254.97 JOD");
    expect(email.textContent).toContain("Total, with tax: 2,294.71 JOD");
    expect(email.htmlContent).toContain("2,294.71 JOD");
});

test("the admin gets an email for every new order", async function () {

    const browser = await createCustomer();

    await createAdmin();
    await db.user.updateMany({ where: { role: "Admin" }, data: { language: "ar" } });
    await placeOrder(browser);

    const email = (await waitForEmails(2)).find(({ to }) => to[0].email === "admin@example.com");

    expect(email.subject).toBe("طلب جديد FYN-1");
    expect(email.textContent).toContain("أرسل Ahmad Test الطلب FYN-1.");
    expect(email.textContent).toContain("سيدفع العميل عند الاستلام.");
    expect(email.textContent).toContain("/dashboard/orders.html");
});

test("every new status sends one email", async function () {

    const browser = await createCustomer();
    const admin = await createAdmin();

    await placeOrder(browser);
    await changeStatus(admin, "Processing");
    await changeStatus(admin, "Processing");
    await changeStatus(admin, "Shipped");
    // The admin gets only the new order
    await waitForEmails(4);

    // The emails leave at the same time, so their order can be different
    expect(sentEmails.map(email => email.subject).sort()).toEqual([
        "New order FYN-1", "Order FYN-1: Processing", "Order FYN-1: Shipped", "We received your order FYN-1"
    ]);
});

test("a refused order sends nothing, and cancelling sends one email", async function () {

    const browser = await createCustomer();

    expect(await placeOrder(browser, { expectedTotal: 1 })).toBeUndefined();
    await placeOrder(browser);
    await waitForEmails();

    await browser.post("/api/orders/FYN-1/cancel").expect(200);
    await browser.post("/api/orders/FYN-1/cancel").expect(409);

    const [, email] = await waitForEmails(2);
    expect(email.textContent).toContain("Your order has been cancelled.");
});

test("the order is saved when the email service is down", async function () {

    const log = vi.spyOn(console, "error").mockImplementation(function () {});

    try {
        emailService.answer = new Error("No internet");

        const browser = await createCustomer();
        expect(await placeOrder(browser)).toMatchObject({ orderNumber: "FYN-1", total: 2549.68 });

        await vi.waitFor(() => expect(log).toHaveBeenCalledOnce());
        expect((await browser.get("/api/orders")).body.orders).toHaveLength(1);
    } finally {
        log.mockRestore();
    }
});

test("a deleted account gets no more emails", async function () {

    const browser = await createCustomer();
    const admin = await createAdmin();

    await placeOrder(browser);
    await changeStatus(admin, "Delivered");
    await waitForEmails(3);

    await browser.post("/api/account/delete").send({ password: customer.password }).expect(204);
    await changeStatus(admin, "Shipped");
    await changeStatus(admin, "Delivered");

    await new Promise(resolve => setTimeout(resolve, 200));
    expect(sentEmails).toHaveLength(3);
});
