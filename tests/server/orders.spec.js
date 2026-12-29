import { test, expect, openNewDevice } from "./database.js";
import { getEarnedPoints, getMostPoints, getPointsValue } from "../../server/src/points.js";
import { addTax, calculateTotals } from "../../server/src/prices.js";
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

    // What a customer could do with the browser tools. The answer of the
    // last save has the real price, so wait for it first.
    await page.evaluate("waitForSaves()");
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


test("the page and the server calculate the same totals", async function ({ page }) {

    await page.goto("/pages/cart.html");

    // Prices with fils and a coupon are the hard ones to round
    const prices = Array.from({ length: 3000 }, (_, index) => (index * 7 + 1) / 100);

    expect(await page.evaluate(prices => prices.map(window.addTax), prices)).toEqual(prices.map(addTax));

    for (const percent of [0, 10, 33]) {
        const totals = await page.evaluate(function ([prices, percent]) {
            return prices.map(price => window.getOrderTotals(price, percent));
        }, [prices, percent]);

        expect(totals).toEqual(prices.map(price => calculateTotals([{ price, quantity: 1 }], percent)));
    }
});

test("the page and the server count the same points", async function ({ page }) {

    await page.goto("/pages/cart.html");

    const prices = Array.from({ length: 2000 }, (_, index) => (index * 37 + 1) / 100);

    for (const settings of [
        { isActive: true, pointsPerDinar: 1, pointsForDinar: 100 },
        { isActive: true, pointsPerDinar: 3, pointsForDinar: 70 }
    ]) {
        const onPage = await page.evaluate(function ([prices, settings]) {

            window.eval("SERVER_DATA").pointsSettings = settings;

            return prices.map(function (price) {
                const most = window.getMostPoints(5000, price);
                const value = window.getPointsValue(most);

                return [most, value, window.getEarnedPoints(price), window.getOrderTotals(price, 10, value)];
            });
        }, [prices, settings]);

        expect(onPage).toEqual(prices.map(function (price) {
            const most = getMostPoints(5000, price, settings);
            const value = getPointsValue(most, settings);

            return [most, value, getEarnedPoints(price, settings), calculateTotals([{ price, quantity: 1 }], 10, value)];
        }));
    }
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
