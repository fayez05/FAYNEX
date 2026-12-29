/* The chat and the translate buttons. The answers are written here, so
   nothing is sent to Gemini. */

import { test, expect } from "./database.js";
import { openDashboard, registerAndLogIn } from "../customer.js";

test.use({ timezoneId: "Asia/Amman" });

const toLines = parts => parts.map(part => `data: ${JSON.stringify(part)}\n\n`).join("");

test("a customer chats with the assistant", async function ({ page }) {

    const sent = [];

    await page.route("**/api/assistant", function (route) {
        sent.push(route.request().postDataJSON().messages);

        return sent.length < 3
            ? route.fulfill({
                contentType: "text/event-stream",
                body: toLines([{ text: "The iPhone " }, { text: "fits <b>you</b>." }, { products: ["iphone-17-pro-max"] }])
            })
            : route.fulfill({ status: 429, json: { error: { code: "ASSISTANT_LIMIT", message: "No messages left today." } } });
    });

    /* A Guest */

    await page.goto("/index.html");
    await page.locator(".assistant-button").click();
    await page.getByRole("button", { name: "Ready questions" }).click();
    await expect(page.locator(".assistant-questions")).toBeVisible();
    await page.getByRole("button", { name: "Chat with the assistant" }).click();
    await page.getByRole("link", { name: "Log in to chat with the assistant" }).click();
    await expect(page).toHaveURL(/login\.html/);


    /* Confirm */

    await page.goto("/pages/register.html");
    await registerAndLogIn(page);
    await page.goto("/pages/shop.html");
    await page.locator(".assistant-button").click();
    await page.getByLabel("I am 18 or older").check();
    await page.getByRole("button", { name: "Start the chat" }).click();


    /* Chat */

    const input = page.getByLabel("Your message");
    const messages = page.locator(".assistant-message");

    await input.fill("A phone");
    await input.press("Enter");
    // The text of the AI never becomes HTML
    await expect(messages.last()).toHaveText("The iPhone fits <b>you</b>.");
    await expect(page.locator(".assistant-products a")).toContainText(["iPhone 17 Pro Max1,274.84 JOD"]);

    // The chat stays on the next page, and the old messages are sent too
    await page.locator(".assistant-products a").click();
    await expect(page).toHaveURL(/product-details/);
    await page.locator(".assistant-button").click();
    await expect(messages.last()).toHaveText("The iPhone fits <b>you</b>.");
    await input.fill("A cheaper one");
    await page.getByRole("button", { name: "Send" }).click();
    await expect(messages).toHaveCount(5);
    await expect(messages.last()).toHaveText("The iPhone fits <b>you</b>.");
    expect(sent[1].map(message => message.role)).toEqual(["user", "model", "user"]);


    /* The Limit Ended */

    await input.fill("One more");
    await input.press("Enter");
    await expect(messages.last()).toHaveText("No messages left today.");
    await expect(page.locator(".assistant-questions")).toBeVisible();
});

test("the admin translates the product form, and reads it before saving", async function ({ page }) {

    const requests = [];

    await page.route("**/api/admin/translate", function (route) {
        const { from, texts } = route.request().postDataJSON();

        requests.push({ from, texts });

        return route.fulfill({ json: { texts: texts.map(text => (from === "en" ? "ترجمة " : "Translation ") + texts.indexOf(text)) } });
    });

    await openDashboard(page, "add-product.html");

    const toArabic = page.getByRole("button", { name: "Translate English to Arabic" });
    const arabicName = page.locator("#product-name-ar");

    await toArabic.click();
    await expect(page.getByText("Please write the text in this language first.")).toBeVisible();

    await page.locator("#product-name").fill("Test Phone");
    await page.locator("#product-description").fill("A phone.");
    await page.locator(".specification-name").first().fill("Warranty");
    await toArabic.click();
    await expect(arabicName).toHaveValue("ترجمة 0");
    await expect(page.locator("#product-description-ar")).toHaveValue("ترجمة 1");
    await expect(page.getByLabel("In Arabic: Warranty")).toHaveValue("ترجمة 2");
    expect(requests).toEqual([{ from: "en", texts: ["Test Phone", "A phone.", "Warranty"] }]);


    /* It Asks Before Replacing */

    await arabicName.fill("هاتف");
    await toArabic.click();
    await page.getByRole("button", { name: "Cancel" }).last().click();
    await expect(arabicName).toHaveValue("هاتف");

    await page.getByRole("button", { name: "Translate Arabic to English" }).click();
    await page.getByRole("button", { name: "Replace" }).click();
    await expect(page.locator("#product-name")).toHaveValue("Translation 0");


    /* The Description in Both Languages */

    await page.route("**/api/admin/describe", function (route) {
        requests.push(route.request().postDataJSON());

        return route.fulfill({ json: { description: { en: "A fast phone.", ar: "هاتف سريع." } } });
    });

    const describe = page.getByRole("button", { name: "Write the Description" });

    await page.locator("#product-name").fill("");
    await page.locator("#product-name-ar").fill("");
    await describe.click();
    await expect(page.getByText("Please write the product name first.")).toBeVisible();

    await page.locator("#product-name").fill("Test Phone");
    await page.locator(".specification-value").first().fill("2 years");
    await describe.click();
    await page.getByRole("button", { name: "Replace" }).click();
    await expect(page.locator("#product-description")).toHaveValue("A fast phone.");
    await expect(page.locator("#product-description-ar")).toHaveValue("هاتف سريع.");
    expect(requests.at(-1)).toMatchObject({ name: "Test Phone", category: "Smartphones" });
    expect(requests.at(-1).specifications).toHaveLength(1);


    /* The Category Form */

    await page.goto("/dashboard/categories.html");
    await page.getByRole("button", { name: "Add Category" }).click();
    await page.locator("#category-name-ar").fill("كاميرات");
    await page.getByRole("button", { name: "Translate Arabic to English" }).click();
    await expect(page.locator("#category-name-en")).toHaveValue("Translation 0");
});
