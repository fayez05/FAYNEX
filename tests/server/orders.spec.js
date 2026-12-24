import { test, expect, openNewDevice } from "./database.js";
import { fillAddress, placeOrder, registerAndLogIn } from "../customer.js";

const watchId = "apple-watch-ultra";

async function openCheckout(page, website = "") {
    await page.goto(`${website}/pages/product-details.html?id=${watchId}`);
    await page.locator(".buy-btn").click();
    await expect(page.locator("#checkout-total")).toHaveText("752.84 JOD");
}


/* ==================== Prices ==================== */

test("changing a price in the browser does not change the order", async function ({ page, database }) {

    await page.goto("/pages/register.html");
    await registerAndLogIn(page);
    await openCheckout(page);

    // What a customer could do with the browser tools
    await page.evaluate("SERVER_DATA.cart[0].price = 1; renderCheckout()");
    await expect(page.locator("#checkout-total")).toHaveText("1.16 JOD");

    await fillAddress(page);
    await page.locator("input[name=payment][value=cod]").check();
    await page.locator(".place-order").click();

    await expect(page.getByText("Your cart or a price has changed.")).toBeVisible();
    expect(await database.order.count()).toBe(0);

    await page.reload();
    await placeOrder(page);
    expect(Number((await database.order.findFirstOrThrow()).total)).toBe(752.84);
});


/* ==================== Last Item ==================== */

test("two customers cannot buy the last item", async function ({ page, browser, database }) {

    await database.product.update({ where: { id: watchId }, data: { stock: 1 } });

    await page.goto("/pages/register.html");
    await registerAndLogIn(page);

    const website = new URL(page.url()).origin;

    await database.user.updateMany({ data: { email: "first@example.com" } });

    const secondPage = await openNewDevice(browser);

    await secondPage.goto(`${website}/pages/register.html`);
    await registerAndLogIn(secondPage);

    // Both see the last one in stock
    await openCheckout(page);
    await openCheckout(secondPage, website);
    await placeOrder(page);

    await fillAddress(secondPage);
    await secondPage.locator("input[name=payment][value=cod]").check();
    await secondPage.locator(".place-order").click();
    await expect(secondPage.getByText("Apple Watch Ultra is out of stock.")).toBeVisible();

    expect(await database.order.count()).toBe(1);
    await secondPage.context().close();
});
