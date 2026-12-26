import { test, expect, openNewDevice } from "./database.js";
import { customer, logOut, registerAndLogIn } from "../customer.js";

/* ==================== Two Devices ==================== */

test("a customer registers on one device and logs in from another", async function ({ page, browser }) {

    await page.goto("/pages/register.html");
    await registerAndLogIn(page);
    await page.goto("/pages/profile.html");
    await expect(page.locator("#profile-full-name")).toHaveText("Ahmad Test");

    // The account is not saved in the browser
    const savedData = await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }));

    expect(savedData).not.toContain(customer.email);

    const laptop = await openNewDevice(browser);

    await laptop.goto(new URL("/pages/login.html", page.url()).href);
    await laptop.locator("#login-email").fill(customer.email.toUpperCase());
    await laptop.locator("#login-password").fill(customer.password);
    await laptop.locator("#login-form button[type=submit]").click();
    await expect(laptop).toHaveURL(/index\.html/);
    await laptop.goto(new URL("/pages/profile.html", page.url()).href);
    await expect(laptop.locator("#profile-full-name")).toHaveText("Ahmad Test");


    /* Logging Out Here Does Not Log Out There */

    await logOut(page);
    await page.goBack();
    await expect(page).toHaveURL(/login\.html/);

    await laptop.reload();
    await expect(laptop.locator("#profile-full-name")).toHaveText("Ahmad Test");
    await laptop.context().close();
});


/* ==================== Used Email ==================== */

test("an email has only one account", async function ({ page, database }) {

    await page.goto("/pages/register.html");
    await registerAndLogIn(page);
    await logOut(page);

    await page.goto("/pages/register.html");
    await page.locator("#register-first-name").fill("Second");
    await page.locator("#register-last-name").fill("Test");
    await page.locator("#register-email").fill(customer.email);
    await page.locator("#register-phone").fill("0791234567");
    await page.locator("#register-password").fill(customer.password);
    await page.locator("#register-confirm-password").fill(customer.password);

    const answer = page.waitForResponse("**/api/auth/register");

    await page.locator("#register-form button[type=submit]").click();
    expect((await answer).status()).toBe(409);
    await expect(page.getByText("already used by another account")).toBeVisible();
    expect(await database.user.count()).toBe(1);
});
