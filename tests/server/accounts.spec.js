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


/* ==================== Language on Another Device ==================== */

test("a new main language opens on the other device too", async function ({ page, browser }) {

    await page.goto("/pages/register.html");
    await registerAndLogIn(page);

    const phone = await openNewDevice(browser);

    await phone.goto(new URL("/pages/login.html", page.url()).href);
    await phone.locator("#login-email").fill(customer.email);
    await phone.locator("#login-password").fill(customer.password);
    await phone.locator("#login-form button[type=submit]").click();
    await expect(phone).toHaveURL(/index\.html/);
    await expect(phone.locator("html")).toHaveAttribute("lang", "en");

    await page.goto("/pages/profile.html#settings");
    await page.locator("#language-form select").selectOption("ar");
    await page.locator("#language-form button").click();
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");

    await phone.reload();
    await expect(phone.locator("html")).toHaveAttribute("lang", "ar");
    await phone.context().close();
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


/* ==================== Forgotten Password ==================== */

test("a customer chooses a new password from the link", async function ({ page, database }) {

    await page.goto("/pages/register.html");
    await registerAndLogIn(page);
    await logOut(page);

    await page.getByRole("link", { name: "Forgot password?" }).click();
    await page.locator("#forgot-email").fill(customer.email);
    await page.getByRole("button", { name: "Send the Link" }).click();
    await expect(page.locator("#forgot-sent")).toBeVisible();
    await expect(page.locator("#forgot-password-form")).toBeHidden();

    // The tests send no emails, so the token is made here
    const { createResetToken } = await import("../../server/src/password-reset.js");
    const { id } = await database.user.findFirstOrThrow();
    const token = await createResetToken(id);

    async function savePassword(password, confirm = password) {
        await page.locator("#new-password").fill(password);
        await page.locator("#confirm-new-password").fill(confirm);
        await page.getByRole("button", { name: "Save the Password" }).click();
    }

    await page.goto(`/pages/reset-password.html#${token}`);

    // Different passwords are not sent
    await savePassword("New-password-2", "New-password-3");
    expect(await database.passwordReset.count()).toBe(1);

    await savePassword("New-password-2");
    await expect(page).toHaveURL(/login\.html\?reset=true/);
    await expect(page.getByText("Your password has been changed")).toBeVisible();

    await page.locator("#login-email").fill(customer.email);
    await page.locator("#login-password").fill("New-password-2");
    await page.locator("#login-form button[type=submit]").click();
    await expect(page).toHaveURL(/index\.html/);


    /* The Same Link Again */

    await page.goto(`/pages/reset-password.html#${token}`);
    await savePassword("New-password-4");
    await expect(page.getByText("This link is not valid anymore")).toBeVisible();
});


/* ==================== Links in the Emails ==================== */

test("a customer confirms the email, and the reminder goes away", async function ({ page, database }) {

    await page.goto("/pages/register.html");
    await registerAndLogIn(page);
    await page.goto("/pages/profile.html");

    const reminder = page.getByText("Please confirm this email");

    await expect(reminder).toBeVisible();
    await page.getByRole("button", { name: "Send the Link Again" }).click();
    await expect(page.getByText("A new link is on its way")).toBeVisible();

    // The tests send no emails, so the token is made here
    const { hashToken } = await import("../../server/src/tokens.js");
    await database.user.updateMany({ data: { emailTokenHash: hashToken("test-token") } });

    await page.goto("/pages/confirm-email.html#wrong");
    await page.getByRole("button", { name: "Confirm My Email" }).click();
    await expect(page.getByText("This link is not valid anymore")).toBeVisible();

    await page.goto("/index.html");
    await page.goto("/pages/confirm-email.html#test-token");
    await page.getByRole("button", { name: "Confirm My Email" }).click();
    await expect(page.getByText("Your email is confirmed")).toBeVisible();

    await page.goto("/pages/profile.html");
    await expect(page.locator("#profile-full-name")).toHaveText("Ahmad Test");
    await expect(reminder).toBeHidden();
});

test("a reader leaves the newsletter with the link", async function ({ page, database }) {

    await page.goto("/index.html");
    await page.locator("#newsletter-email").fill("reader@example.com");
    await page.locator("#newsletter-subscribe").click();
    await expect(page.getByText("Thank you for subscribing")).toBeVisible();

    const { leaveToken } = await database.subscriber.findFirstOrThrow();

    await page.goto(`/pages/leave-newsletter.html#${leaveToken}`);
    await page.getByRole("button", { name: "Leave the Newsletter" }).click();
    await expect(page.getByText("You left the newsletter")).toBeVisible();
    expect(await database.subscriber.count()).toBe(0);
});
