import request from "supertest";
import { beforeEach, expect, test } from "vitest";
import { defaultProducts } from "../prisma/default-data.js";
import { app } from "../src/app.js";
import { db } from "../src/db.js";
import { createFirstAdmin } from "../src/users.js";
import { createAdmin, createCustomer, customer } from "./customers.js";
import { resetDatabase } from "./reset-database.js";

beforeEach(resetDatabase);

const watchId = "apple-watch-ultra";
const phoneId = "iphone-17-pro-max";
const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]);

const form = {
    name: "Test Phone", category: "smartphones", brand: "Test", originalPrice: 200, discount: 10,
    stock: 5, status: "Active", description: "A phone.", image: "FAYNEX-logo.png", colors: [],
    translations: { ar: { name: "هاتف تجريبي", description: "هاتف.", words: {} } }
};

// Two colors, and only three of the four combinations
const optionsForm = {
    ...form,
    colors: [{ name: "Black", image: "FAYNEX-logo.png" }, { name: "Blue", image: "iphone17proMaxBlue.jpg" }],
    optionNames: ["Memory", "Storage"],
    variants: [
        { color: "Black", option: "8GB / 256GB", originalPrice: 300, cost: 200, stock: 4 },
        { color: "Black", option: "16GB / 512GB", originalPrice: 400, cost: 250, stock: 0 },
        { color: "Blue", option: "8GB / 256GB", originalPrice: 200, cost: 150, stock: 3 }
    ],
    translations: {
        ar: {
            ...form.translations.ar,
            words: {
                Black: "أسود", Blue: "أزرق", Memory: "الذاكرة", Storage: "سعة التخزين",
                "8GB": "8 جيجابايت", "16GB": "16 جيجابايت", "256GB": "256 جيجابايت", "512GB": "512 جيجابايت"
            }
        }
    }
};

const settings = {
    storeName: "FAYNEX", storeEmail: "shop@example.com", storePhone: "0790000000",
    storeAddress: "Irbid", storeWebsite: ""
};

async function placeOrder() {

    const browser = await createCustomer();

    await browser.patch("/api/cart").send({ items: [{ id: watchId, quantity: 2 }] }).expect(200);
    await browser.post("/api/orders").send({
        customer,
        shippingAddress: { country: "Jordan", governorate: "Amman", streetAddress: "Street 1" },
        paymentMethod: "CashOnDelivery",
        expectedTotal: 1505.68
    }).expect(201);
}

const getStock = async () => (await db.product.findUniqueOrThrow({ where: { id: watchId } })).stock;


/* ==================== Who Can Enter ==================== */

test("every admin route is closed for guests and customers", async function () {

    const buyer = await createCustomer();

    const routes = [
        ["get", "/dashboard"], ["get", "/orders"], ["get", "/customers"], ["get", "/customers/1/orders"], ["get", "/numbers"],
        ["get", "/sales"], ["get", "/product-sales"], ["get", "/audit-log"], ["get", "/my-address"], ["post", "/images"], ["post", "/products"], ["post", "/translate"], ["post", "/describe"],
        ["put", `/products/${watchId}`], ["delete", `/products/${watchId}`],
        ["put", "/orders/FYN-1/status"], ["post", "/messages/read"], ["put", "/settings"]
    ];

    for (const [method, path] of routes) {
        await request(app)[method](`/api/admin${path}`).expect(401);
        await buyer[method](`/api/admin${path}`).expect(403);
    }

    expect(await db.product.count({ where: { id: watchId } })).toBe(1);
});

test("the dashboard pages are only for the admin", async function () {

    const buyer = await createCustomer();
    const admin = await createAdmin();
    const page = "/dashboard/dashboard.html";

    await request(app).get(page).expect(302).expect("Location", "/pages/login.html");
    await request(app).get("/DASHBOARD/dashboard.html").expect(302);
    await buyer.get(page).expect(302);
    await admin.get(page).expect(200);

    // The data of all customers is only for the admin too
    const data = "/js/server-data.js?page=dashboard";

    expect((await buyer.get(data).buffer()).text).not.toContain('"subscribers"');
    expect((await admin.get(data).buffer()).text).toContain('"subscribers"');
    expect((await admin.get("/js/server-data.js").buffer()).text).not.toContain('"subscribers"');
});

test("a customer cannot become an admin", async function () {

    const { body } = await request(app).post("/api/auth/register")
        .send({ ...customer, role: "Admin", isAdmin: true }).expect(201);

    expect(body.user.isAdmin).toBe(false);

    const buyer = await createCustomer({ email: "second@example.com" });

    await buyer.put("/api/account").send({ ...customer, email: "second@example.com", role: "Admin" }).expect(200);
    await buyer.get("/api/admin/dashboard").expect(403);
});

test("registering with the admin email first does not help", async function () {

    const attacker = await createCustomer({ email: "admin@example.com" });

    await createFirstAdmin("admin@example.com", "Test-admin-password");
    await attacker.get("/api/admin/dashboard").expect(401);
    await request(app).post("/api/auth/login")
        .send({ email: "admin@example.com", password: customer.password }).expect(401);
});


/* ==================== Products ==================== */

test("adds a product, and the server calculates its price", async function () {

    const admin = await createAdmin();
    const first = await admin.post("/api/admin/products").send({ ...form, price: 1, sku: "ONE" }).expect(201);
    const second = await admin.post("/api/admin/products").send({ ...form, sku: "TWO" }).expect(201);

    expect(first.body.product).toMatchObject({ id: "test-phone", price: 180, originalPrice: 200, stock: 5 });
    expect(second.body.product.id).toBe("test-phone-2");
    await admin.post("/api/admin/products").send({ ...form, sku: "TWO" }).expect(409);
});

test("refuses wrong products", async function () {

    const admin = await createAdmin();

    for (const change of [
        { name: " " }, { originalPrice: 0 }, { originalPrice: "200" }, { discount: 95 }, { stock: -1 },
        { status: "Deleted" }, { category: "nothing" }, { image: "../server/.env" },
        { image: "https://example.com/a.jpg" }, { image: 'a.jpg" onerror="alert(1)' }
    ]) {
        await admin.post("/api/admin/products").send({ ...form, ...change }).expect(400);
    }

    const [variant] = optionsForm.variants;
    const battery = { name: "Battery", value: "5000 mAh" };

    for (const change of [
        { variants: [] },
        { variants: [variant, variant] },
        { variants: [{ ...variant, color: "Pink" }] },
        { variants: [{ ...variant, color: "" }] },
        { variants: [{ ...variant, option: "8GB" }] },
        { variants: [{ ...variant, option: "8GB / " }] },
        { variants: [{ ...variant, stock: -1 }] },
        { variants: [{ ...variant, cost: -1 }] },
        { variants: [{ ...variant, originalPrice: 0 }] },
        { colors: [], optionNames: [] },
        { specifications: [battery, battery] },
        { specifications: [{ ...battery, name: " " }] },
        { specifications: [{ ...battery, value: "" }] },
        { specifications: "Battery" },
        { optionNames: ["Memory", "Memory"] },
        { colors: [optionsForm.colors[0], optionsForm.colors[0]] },
        { colors: [{ name: "Black", image: "javascript:alert(1)" }] }
    ]) {
        await admin.post("/api/admin/products").send({ ...optionsForm, ...change }).expect(400);
    }

    expect(await db.product.count()).toBe(defaultProducts.length);
});

test("every combination of the options has its own price, cost, and stock", async function () {

    const admin = await createAdmin();
    const { body: { product } } = await admin.post("/api/admin/products").send(optionsForm).expect(201);

    // The shop shows the lowest price, and all the stock
    expect(product).toMatchObject({ price: 180, originalPrice: 200, cost: 150, stock: 7 });
    expect(product.variants[0]).toEqual({
        color: "Black", option: "8GB / 256GB", price: 270, originalPrice: 300, cost: 200, stock: 4
    });

    // One combination is removed, and another one is changed
    const variants = [{ ...optionsForm.variants[0], originalPrice: 500, stock: 9, previousStock: 4 }];
    const { body } = await admin.put(`/api/admin/products/${product.id}`)
        .send({ ...optionsForm, variants }).expect(200);

    expect(body.product).toMatchObject({ price: 450, stock: 9 });
    expect(body.product.variants).toHaveLength(1);

    // And back to a product without options
    const { body: simple } = await admin.put(`/api/admin/products/${product.id}`).send(form).expect(200);

    expect(simple.product).toMatchObject({ price: 180, variants: [], colors: [], optionNames: [] });
});

test("the specifications of a product are saved in their order", async function () {

    const admin = await createAdmin();
    const specifications = [{ name: "Screen", value: "6.5-inch" }, { name: "Battery", value: "5000 mAh" }];
    const words = { Screen: "الشاشة", "6.5-inch": "6.5 بوصة", Battery: "البطارية", "5000 mAh": "5000 مللي أمبير" };

    await admin.post("/api/admin/products").send({
        ...form, specifications, translations: { ar: { ...form.translations.ar, words } }
    }).expect(201);

    const { body } = await request(app).get("/api/products/test-phone").expect(200);

    expect(body.product.specifications).toEqual(specifications);
});

test("orders placed while the form is open are not lost", async function () {

    const admin = await createAdmin();

    // The admin opened the form with 20, a customer bought 2, the admin adds 10
    await placeOrder();
    await admin.put(`/api/admin/products/${watchId}`)
        .send({ ...form, stock: 30, previousStock: 20 }).expect(200);

    expect(await getStock()).toBe(28);
});

test("orders of an option are not lost while the form is open", async function () {

    const admin = await createAdmin();
    const { body: { product } } = await admin.post("/api/admin/products").send(optionsForm).expect(201);

    // The form was opened with 4, and 1 was sold after that
    await db.productVariant.updateMany({ where: { productId: product.id, stock: 4 }, data: { stock: 3 } });

    const variants = optionsForm.variants.map(variant => ({ ...variant, previousStock: variant.stock }));

    variants[0].stock = 10;

    const { body } = await admin.put(`/api/admin/products/${product.id}`)
        .send({ ...optionsForm, variants }).expect(200);

    expect(body.product.variants.map(variant => variant.stock)).toEqual([9, 0, 3]);
    expect(body.product.stock).toBe(12);
});

test("an option with an open order is removed only after a question", async function () {

    const admin = await createAdmin();
    const { body: { product } } = await admin.post("/api/admin/products").send(optionsForm).expect(201);
    const save = data => admin.put(`/api/admin/products/${product.id}`)
        .send({ ...optionsForm, variants: optionsForm.variants.slice(1), ...data });

    // Without orders there is no question
    await save().expect(200);
    await save({ variants: optionsForm.variants }).expect(200);
    await placeOrder();
    await db.orderItem.updateMany({ data: { productId: product.id, color: "Black", option: "8GB / 256GB" } });

    const { body } = await save().expect(409);

    expect(body.error.code).toBe("OPTION_ORDERED");
    expect(body.error.message).toContain("Test Phone (Black / 8GB / 256GB) is in the open order FYN-1.");

    // The other options are free, and a finished order does not matter
    await save({ variants: optionsForm.variants.slice(0, 2) }).expect(200);
    await save({ canRemoveOrdered: true }).expect(200);
    await save({ variants: optionsForm.variants }).expect(200);
    await db.order.updateMany({ data: { status: "Delivered" } });
    await save().expect(200);
});

test("deletes a product, and old orders keep it", async function () {

    const admin = await createAdmin();

    await placeOrder();
    await admin.delete(`/api/admin/products/${watchId}`).expect(204);
    await admin.delete(`/api/admin/products/${watchId}`).expect(404);

    const { body } = await admin.get("/api/admin/orders").expect(200);

    expect(body.orders[0].products[0].name).toBe("Apple Watch Ultra");

    // Cancelling must work without the product
    await admin.put("/api/admin/orders/FYN-1/status").send({ status: "Cancelled" }).expect(200);
});


/* ==================== Images ==================== */

test("uploads an image and shows it", async function () {

    const admin = await createAdmin();
    const { body } = await admin.post("/api/admin/images").type("image/jpeg").send(jpeg).expect(201);
    const image = await request(app).get(body.image).expect(200).expect("Content-Type", "image/jpeg");

    expect(image.body.equals(jpeg)).toBe(true);
    await admin.post("/api/admin/products").send({ ...form, image: body.image }).expect(201);
});

test("refuses files that are not images", async function () {

    const admin = await createAdmin();

    await admin.post("/api/admin/images").type("image/jpeg").send(Buffer.from("<script>")).expect(400);
    await admin.post("/api/admin/images").type("image/svg+xml").send("<svg/>").expect(400);
    await admin.post("/api/admin/images").type("image/jpeg").send(Buffer.alloc(3 * 1024 * 1024)).expect(413);
    await request(app).get("/uploads/nothing").expect(404);
});


/* ==================== Orders ==================== */

test("cancelling returns the stock, and undoing it takes the stock again", async function () {

    const admin = await createAdmin();
    const setStatus = (status, canReopen) => admin.put("/api/admin/orders/FYN-1/status").send({ status, canReopen });

    await placeOrder();
    await setStatus("Cancelled").expect(200);
    await setStatus("Cancelled").expect(200);
    expect(await getStock()).toBe(20);

    // The page of the admin can be older than the cancelling
    expect((await setStatus("Shipped").expect(409)).body.error.code).toBe("ORDER_CANCELLED");
    expect(await getStock()).toBe(20);

    await setStatus("Shipped", true).expect(200);
    expect(await getStock()).toBe(18);

    // Undoing is not possible if somebody else bought the products
    await setStatus("Cancelled").expect(200);
    await db.product.update({ where: { id: watchId }, data: { stock: 1 } });
    await setStatus("Pending", true).expect(409);
    expect(await getStock()).toBe(1);

    await setStatus("Lost").expect(400);
    await admin.put("/api/admin/orders/FYN-9/status").send({ status: "Shipped" }).expect(404);
});


/* ==================== Messages, Newsletter, Settings ==================== */

test("messages and subscribers arrive in the dashboard", async function () {

    const admin = await createAdmin();
    const message = { name: "Sara", email: "sara@example.com", subject: "Hello", message: "A question" };

    await request(app).post("/api/messages").send(message).expect(204);
    await request(app).post("/api/messages").send({ ...message, message: " " }).expect(400);
    await request(app).post("/api/subscribers").send({ email: "Sara@Example.com" }).expect(204);
    await request(app).post("/api/subscribers").send({ email: "sara@example.com" }).expect(409);
    await request(app).post("/api/subscribers").send({ email: "wrong" }).expect(400);

    const { body } = await admin.get("/api/admin/dashboard").expect(200);

    expect(body.messages).toMatchObject([{ ...message, status: "New" }]);
    expect(body.subscribers).toMatchObject([{ email: "sara@example.com", hasAccount: false }]);

    await admin.post("/api/admin/messages/read").send({ ids: [body.messages[0].id] }).expect(204);
    expect((await admin.get("/api/admin/dashboard")).body.messages[0].status).toBe("Read");
});

test("the settings appear in the store", async function () {

    const admin = await createAdmin();

    await admin.put("/api/admin/settings").send(settings).expect(200);
    await admin.put("/api/admin/settings").send({ ...settings, storeEmail: "wrong" }).expect(400);

    expect((await request(app).get("/js/server-data.js").buffer()).text).toContain("shop@example.com");
});


/* ==================== Lists and Numbers ==================== */

test("the orders arrive in pages, with a search and a status", async function () {

    const admin = await createAdmin();

    await placeOrder();

    const { id, ...order } = await db.order.findFirstOrThrow();

    await db.order.createMany({
        data: Array.from({ length: 11 }, (_, index) => ({
            ...order, firstName: "Sara", lastName: "Omar", status: index < 3 ? "Shipped" : "Cancelled"
        }))
    });

    const read = async query => (await admin.get("/api/admin/orders").query(query).expect(200)).body;
    const first = await read({});

    expect(first).toMatchObject({
        total: 12, counts: { Pending: 1, Processing: 0, Shipped: 3, Delivered: 0, Cancelled: 8 }
    });
    expect(first.orders.map(item => item.orderNumber)).toEqual([12, 11, 10, 9, 8, 7, 6, 5].map(number => `FYN-${number}`));
    expect((await read({ page: 2 })).orders).toHaveLength(4);
    expect(await read({ status: "Shipped" })).toMatchObject({ total: 3, counts: { Cancelled: 8 } });

    // By number, or by words of the name and email
    expect((await read({ search: "#fyn-1" })).orders).toMatchObject([{ orderNumber: `FYN-${id}` }]);
    expect((await read({ search: "sara OMAR" })).total).toBe(11);
    expect((await read({ search: "ahmad omar" })).total).toBe(0);

    await admin.get("/api/admin/orders?page=0").expect(400);
    await admin.get("/api/admin/orders?status=Lost").expect(400);
});

test("the numbers count only the sales", async function () {

    const admin = await createAdmin();

    await placeOrder();

    const order = await db.order.findFirstOrThrow({ omit: { id: true } });
    const item = await db.orderItem.findFirstOrThrow({ omit: { id: true, orderId: true } });

    const addOrder = (changes, itemChanges) => db.order.create({
        data: { ...order, ...changes, items: { create: { ...item, ...itemChanges } } }
    });

    await db.orderItem.updateMany({ data: { cost: null } });
    // Not a sale, not paid, and an old one with a cost
    await addOrder({ status: "Cancelled" });
    await addOrder({ paymentMethod: "Card", payBefore: new Date() });
    await addOrder({ createdAt: new Date("2026-01-15T10:00:00Z") }, { cost: 300 });

    const { body: { numbers } } = await admin.get("/api/admin/numbers")
        .query({ monthStart: "2026-02-01T00:00:00.000Z" }).expect(200);

    expect(numbers).toEqual({
        orders: 4, ordersThisMonth: 3, revenue: 3011.36, revenueThisMonth: 1505.68,
        customers: 1, customersThisMonth: 1, customersWithOrders: 1, guests: 0
    });

    const dates = ["2026-01-01T00:00:00.000Z", "2026-02-01T00:00:00.000Z", "2100-01-01T00:00:00.000Z"].join();
    const { body: { sales } } = await admin.get("/api/admin/sales").query({ dates }).expect(200);

    // 1505.68 with tax is 1298 without it, and the store paid 600
    expect(sales).toEqual([
        { orders: 1, sales: 1505.68, tax: 207.68, cost: 600, profit: 698, ordersWithoutCost: 0 },
        { orders: 1, sales: 1505.68, tax: 207.68, cost: 0, profit: 0, ordersWithoutCost: 1 }
    ]);

    const { body: { products } } = await admin.get("/api/admin/product-sales").expect(200);

    expect(products).toMatchObject([{ id: watchId, name: "Apple Watch Ultra", quantity: 4, revenue: 3011.36 }]);

    await admin.get("/api/admin/sales?dates=today").expect(400);
    await admin.get("/api/admin/numbers").expect(400);
});


/* ==================== Customers and Audit Log ==================== */

test("the customers arrive in pages, with their orders and points", async function () {

    const admin = await createAdmin();

    await placeOrder();
    await createCustomer({ email: "sara@example.com", firstName: "Sara" });

    const { body } = await admin.get("/api/admin/customers").expect(200);

    expect(body).toMatchObject({ total: 2, customers: [{ firstName: "Sara", ordersCount: 0, points: 0 }, { ordersCount: 1 }] });
    expect((await admin.get("/api/admin/customers?search=sara").expect(200)).body.total).toBe(1);

    const { body: { orders } } = await admin.get(`/api/admin/customers/${body.customers[1].id}/orders`).expect(200);
    expect(orders).toMatchObject([{ orderNumber: "FYN-1" }]);
});

test("the customers list has no admins and no passwords", async function () {

    const admin = await createAdmin();

    await createCustomer();

    const { body, text } = await admin.get("/api/admin/customers").expect(200);

    expect(body.customers.map(user => user.email)).toEqual([customer.email]);
    expect(text).not.toMatch(/password/i);
});

test("the audit log keeps who changed what", async function () {

    const admin = await createAdmin();

    await placeOrder();
    await admin.put("/api/admin/orders/FYN-1/status").send({ status: "Shipped" }).expect(200);
    await admin.delete(`/api/admin/products/${phoneId}`).expect(204);

    // A change that failed is not in the log
    await admin.delete("/api/admin/products/nothing").expect(404);

    const { body } = await admin.get("/api/admin/audit-log").expect(200);

    expect(body.logs).toMatchObject([
        { admin: "admin@example.com", action: "product.delete", target: phoneId },
        { action: "order.status", target: "FYN-1", changes: { status: { from: "Pending", to: "Shipped" } } }
    ]);
});


/* ==================== Shopping ==================== */

test("an admin cannot shop or write reviews", async function () {

    const admin = await createAdmin();

    const requests = [
        admin.get("/api/cart"),
        admin.patch("/api/cart").send({ items: [{ id: "apple-watch-ultra", quantity: 1 }] }),
        admin.post("/api/cart/merge").send({ items: [{ id: "apple-watch-ultra", quantity: 1 }] }),
        admin.patch("/api/wishlist").send({ products: [{ id: "apple-watch-ultra", quantity: 1 }] }),
        admin.post("/api/orders").send({}),
        admin.put("/api/products/apple-watch-ultra/review").send({ rating: 5, comment: "Very good" })
    ];

    for (const response of await Promise.all(requests)) {
        expect(response.status).toBe(403);
        expect(response.body.error.code).toBe("CUSTOMERS_ONLY");
    }

    expect(await db.cartItem.count()).toBe(0);
    expect(await db.review.count()).toBe(0);
});


/* ==================== Cost Price ==================== */

test("only the admin sees the cost, and every order keeps its own", async function () {

    const phoneId = "iphone-17-pro-max";
    const admin = await createAdmin();
    const browser = await createCustomer();

    // Every option has its own cost
    const setCost = cost => db.productVariant.updateMany({
        where: { productId: phoneId, option: "1TB" }, data: { cost }
    });

    await setCost(1200);
    await browser.patch("/api/cart").send({
        items: [
            { id: phoneId, color: "Black", option: "1TB", quantity: 1 },
            { id: "playstation-6", quantity: 1 }
        ]
    }).expect(200);

    const { body: placed } = await browser.post("/api/orders").send({
        customer: { firstName: "Ahmad", lastName: "Test", email: customer.email, phone: customer.phone },
        shippingAddress: { country: "Jordan", governorate: "Amman", streetAddress: "Street 1" },
        paymentMethod: "CashOnDelivery",
        expectedTotal: 1738.84 + 636.84
    }).expect(201);

    const answers = [
        placed,
        (await browser.get("/api/orders").expect(200)).body,
        (await browser.get("/api/products").expect(200)).body,
        (await browser.get(`/api/products/${phoneId}`).expect(200)).body,
        (await browser.get("/js/server-data.js?page=dashboard").expect(200)).text,
        (await browser.post(`/api/orders/${placed.order.orderNumber}/cancel`).expect(200)).body
    ];

    answers.forEach(answer => expect(JSON.stringify(answer)).not.toMatch(/cost\W/));

    // A new cost does not change the old order
    await setCost(1);

    const { body } = await admin.get("/api/admin/orders").expect(200);
    const { body: { products } } = await admin.get("/api/admin/dashboard").expect(200);

    expect(body.orders[0].products.map(product => product.cost)).toEqual([1200, null]);
    expect(products.find(product => product.id === phoneId).variants[2]).toMatchObject({ option: "1TB", cost: 1 });
});


/* ==================== Categories ==================== */

test("adds a category, and deletes only an empty one", async function () {

    const admin = await createAdmin();
    const form = {
        name: "Smart Home", description: "Lights and sensors", icon: "fa-house-signal", image: "tv.jpg",
        translations: { ar: { name: "المنزل الذكي", description: "إضاءة ومستشعرات" } }
    };

    const { body } = await admin.post("/api/admin/categories").send(form).expect(201);
    expect(body.category).toEqual({ id: "smart-home", ...form });

    await admin.post("/api/admin/categories").send({ ...form, name: " smart home " }).expect(409);

    // Used in one of the languages is enough
    await admin.post("/api/admin/categories").send({ ...form, name: "Home" }).expect(409);

    // A name without English letters cannot be the id
    for (const [id, name] of [["category", "كاميرات"], ["category-2", "طابعات"]]) {
        const { body: arabic } = await admin.post("/api/admin/categories")
            .send({ ...form, name, translations: { ar: { name, description: "وصف" } } }).expect(201);
        expect(arabic.category.id).toBe(id);
    }

    const { body: list } = await request(app).get("/api/categories").expect(200);
    expect(list.categories.map(category => category.id).slice(5)).toEqual(["gaming", "smart-home", "category", "category-2"]);

    const { body: refused } = await admin.delete("/api/admin/categories/laptops").expect(409);
    expect(refused.error.code).toBe("CATEGORY_HAS_PRODUCTS");

    await admin.delete("/api/admin/categories/smart-home").expect(204);
    await admin.delete("/api/admin/categories/smart-home").expect(404);

    const { body: log } = await admin.get("/api/admin/audit-log").expect(200);
    expect(log.logs.map(item => item.action)).toEqual([
        "category.delete", "category.add", "category.add", "category.add"
    ]);
});

test("refuses wrong categories, and customers cannot change them", async function () {

    const admin = await createAdmin();
    const browser = await createCustomer();
    const form = { name: "Cameras", icon: "fa-camera", image: "tv.jpg", translations: { ar: { name: "كاميرات" } } };

    for (const change of [{ name: " " }, { icon: 'fa-x" onload="' }, { image: "https://example.com/a.jpg" },
        { translations: undefined }, { translations: { ar: { name: "" } } }, { description: "Only in English" }]) {
        await admin.post("/api/admin/categories").send({ ...form, ...change }).expect(400);
    }

    await browser.post("/api/admin/categories").send(form).expect(403);
    await browser.delete("/api/admin/categories/gaming").expect(403);
    expect(await db.category.count()).toBe(6);
});


test("edits a category, but its name stays different from the others", async function () {

    const admin = await createAdmin();
    const { body: list } = await request(app).get("/api/categories").expect(200);
    const { id, ...laptops } = list.categories.find(category => category.id === "laptops");
    const form = { ...laptops, name: "Notebooks", translations: { ar: { name: "دفاتر", description: "وصف" } } };

    const { body } = await admin.put("/api/admin/categories/" + id).send(form).expect(200);
    expect(body.category).toEqual({ id, ...form });

    await admin.put("/api/admin/categories/" + id).send({ ...form, name: "tvs" }).expect(409);
    await admin.put("/api/admin/categories/unknown").send(form).expect(404);

    const customerBrowser = await createCustomer();
    await customerBrowser.put("/api/admin/categories/" + id).send(form).expect(403);
});


/* ==================== Both Languages ==================== */

test("a product needs both languages", async function () {

    const admin = await createAdmin();
    const { ar } = optionsForm.translations;
    const send = change => admin.post("/api/admin/products").send({ ...optionsForm, ...change });

    for (const change of [
        { translations: undefined },
        { translations: { ar: { ...ar, name: " " } } },
        { translations: { ar: { ...ar, description: "" } } },
        // Black has no Arabic
        { translations: { ar: { ...ar, words: { ...ar.words, Black: "" } } } },
        { features: ["Fast"] },
        { specifications: [{ name: "Camera", value: "50MP" }] }
    ]) {
        await send(change).expect(400);
    }

    const words = { ...ar.words, Camera: "الكاميرا", "50MP": "50 ميجابكسل", Unused: "غير مستخدم" };
    const { body } = await send({
        features: ["Fast"], specifications: [{ name: "Camera", value: "50MP" }],
        translations: { ar: { ...ar, features: ["سريع"], words } }
    }).expect(201);

    delete words.Unused;
    expect(body.product.features).toEqual(["Fast"]);
    expect(body.product.translations.ar).toEqual({ ...ar, features: ["سريع"], words });
});

test("a model needs its group, and its name in both languages", async function () {

    const admin = await createAdmin();
    const { ar } = form.translations;
    const model = { modelGroup: "Test Phone", modelName: "Pro", translations: { ar: { ...ar, modelName: "برو" } } };
    const send = change => admin.post("/api/admin/products").send({ ...form, ...model, ...change });

    for (const change of [{ modelGroup: " " }, { modelName: "" }, { translations: { ar } }]) {
        const { body } = await send(change).expect(400);
        expect(body.error.message).toContain("model group");
    }

    const { body } = await send({}).expect(201);
    expect(body.product).toMatchObject(model);

    // Leaving the group again
    const { body: alone } = await admin.put("/api/admin/products/" + body.product.id).send(form).expect(200);
    expect(alone.product).toMatchObject({ modelGroup: "", modelName: "" });
});

test("the first products have every word in Arabic", async function () {

    const admin = await createAdmin();
    const { body: list } = await request(app).get("/api/products").expect(200);

    // The same rule as a product that the admin saves
    for (const { id, ...product } of list.products) {
        const { body } = await admin.put("/api/admin/products/" + id).send(product);
        expect(body.error, id).toBeUndefined();
        expect(body.product.translations, id).toEqual(product.translations);
    }
});


/* ==================== Offers and Coupons ==================== */

test("an offer changes the prices together, and ending it returns them exactly", async function () {

    const admin = await createAdmin();
    const phoneId = "iphone-17-pro-max";
    const productIds = [phoneId, "sony-wh-1000xm6"];
    const read = async () => (await request(app).get("/api/products").expect(200)).body.products;
    const before = await read();

    const saveOffer = data => admin.put("/api/admin/offers").send({ productIds, ...data });

    const { body } = await saveOffer({ discount: 15 }).expect(200);
    const phone = body.products.find(product => product.id === phoneId);

    // 1099 - 15%, and 1TB is 1499 - 15%
    expect(phone).toMatchObject({ originalPrice: 1099, price: 934.15, discount: 15 });
    expect(phone.variants[2]).toMatchObject({ option: "1TB", originalPrice: 1499, price: 1274.15 });

    // A second offer is from the original price, not from the first offer
    await saveOffer({ discount: 33 }).expect(200);
    expect((await read()).find(product => product.id === phoneId).price).toBe(736.33);

    await saveOffer({ discount: 0 }).expect(200);
    expect(await read()).toEqual(before);

    // One wrong product stops everything
    await saveOffer({ productIds: [phoneId, "nothing"], discount: 20 }).expect(404);
    await saveOffer({ discount: 95 }).expect(400);
    await saveOffer({ productIds: [], discount: 10 }).expect(400);
    expect(await read()).toEqual(before);
});

test("the admin adds, stops, and deletes coupons", async function () {

    const admin = await createAdmin();
    const add = data => admin.post("/api/admin/coupons").send(data);
    const check = () => request(app).post("/api/coupons/check").send({ code: "summer20" });

    await add({ code: " summer20 ", percent: 20 }).expect(201);
    await add({ code: "SUMMER20", percent: 30 }).expect(409);
    await add({ code: "<b>", percent: 20 }).expect(400);
    await add({ code: "FREE", percent: 100 }).expect(400);
    await add({ code: "FREE", percent: 20, usesPerCustomer: 0 }).expect(400);
    await check().expect(200);

    const edit = data => admin.put("/api/admin/coupons/SUMMER20").send(data);
    await edit({ usesPerCustomer: "2" }).expect(400);
    await edit({ usesPerCustomer: 1.5 }).expect(400);
    expect((await edit({ usesPerCustomer: 2 }).expect(200)).body.coupon)
        .toMatchObject({ usesPerCustomer: 2, isActive: true, percent: 20 });

    await admin.put("/api/admin/coupons/SUMMER20").send({ isActive: false }).expect(200);
    await check().expect(400);
    await admin.put("/api/admin/coupons/NOTHING").send({ isActive: false }).expect(404);

    const { body } = await admin.get("/api/admin/dashboard").expect(200);
    expect(body.coupons).toMatchObject([
        { code: "SUMMER20", percent: 20, isActive: false, usesPerCustomer: 2 },
        { code: "FAYNEX10", percent: 10, isActive: true, usesPerCustomer: null }
    ]);

    await admin.delete("/api/admin/coupons/SUMMER20").expect(204);
    await admin.delete("/api/admin/coupons/SUMMER20").expect(404);
});

test("customers cannot change offers and coupons", async function () {

    const browser = await createCustomer();

    await browser.put("/api/admin/offers").send({ productIds: ["playstation-6"], discount: 90 }).expect(403);
    await browser.post("/api/admin/coupons").send({ code: "MINE", percent: 90 }).expect(403);
    await browser.put("/api/admin/coupons/FAYNEX10").send({ isActive: false }).expect(403);
    await browser.delete("/api/admin/coupons/FAYNEX10").expect(403);
});
