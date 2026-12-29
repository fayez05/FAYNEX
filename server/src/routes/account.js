import express, { Router } from "express";
import { confirmEmail, emailAccountChange, emailConfirmLink, tokenSchema } from "../account-emails.js";
import { validate } from "../errors.js";
import {
    confirmEmailLimit, loginAddressLimit, loginLimit, passwordLimit, pictureLimit, registerLimit,
    resetAddressLimit, resetEmailLimit
} from "../limits.js";
import { forgotPasswordSchema, resetPassword, resetPasswordSchema, sendResetLink } from "../password-reset.js";
import { endOtherSessions, endSession, requireCustomer, requireUser, startSession } from "../sessions.js";
import {
    changeEmail, changeEmailSchema, changePassword, changePasswordSchema, changePicture,
    checkLogin, createUser, deleteAccount, deleteAccountSchema, formatUser,
    languageSchema, loginSchema, profileSchema, registerSchema, updateUser
} from "../users.js";

export const accountRouter = Router();


/* ==================== Register, Log In, Log Out ==================== */

accountRouter.post("/auth/register", registerLimit, async function (req, res) {
    const user = await createUser(validate(registerSchema, req.body));

    emailConfirmLink(user);

    res.status(201).json({ user: formatUser(user) });
});

accountRouter.post("/auth/login", loginAddressLimit, loginLimit, async function (req, res) {
    const { remember, ...login } = validate(loginSchema, req.body);
    const user = await checkLogin(login);

    await endSession(req, res);
    await startSession(res, user.id, remember);
    res.json({ user: formatUser(user) });
});

accountRouter.post("/auth/logout", async function (req, res) {
    await endSession(req, res);
    res.status(204).end();
});


/* ==================== Forgotten Password ==================== */

// The answer is sent first. With or without an account it is the same,
// and it takes the same time.
accountRouter.post("/auth/forgot-password", resetAddressLimit, resetEmailLimit, function (req, res) {
    const data = validate(forgotPasswordSchema, req.body);

    res.status(204).end();
    sendResetLink(data).catch(console.error);
});

accountRouter.post("/auth/reset-password", loginAddressLimit, async function (req, res) {
    const user = await resetPassword(validate(resetPasswordSchema, req.body));

    emailAccountChange(user, "password");
    await endSession(req, res);
    res.status(204).end();
});


/* ==================== Confirm the Email ==================== */

// From the link in the email, also in a browser without a login
accountRouter.post("/auth/confirm-email", loginAddressLimit, async function (req, res) {
    await confirmEmail(validate(tokenSchema, req.body));
    res.status(204).end();
});

accountRouter.post("/account/confirm-email", requireUser, confirmEmailLimit, function (req, res) {
    emailConfirmLink(req.user);
    res.status(204).end();
});


/* ==================== My Account ==================== */

accountRouter.get("/account", requireUser, function (req, res) {
    res.json({ user: formatUser(req.user) });
});

accountRouter.put("/account", requireUser, async function (req, res) {
    const user = await updateUser(req.user.id, validate(profileSchema, req.body));

    res.json({ user: formatUser(user) });
});

accountRouter.put("/account/language", requireUser, async function (req, res) {
    const user = await updateUser(req.user.id, validate(languageSchema, req.body));

    res.json({ user: formatUser(user) });
});

const readPicture = express.raw({ type: "image/jpeg", limit: "300kb" });

accountRouter.put("/account/image", requireUser, pictureLimit, readPicture, async function (req, res) {

    // Without a picture the body is not a file, and saveImage() refuses it
    const user = await changePicture(req.user.id, req.body ?? {});

    res.json({ user: formatUser(user) });
});

accountRouter.delete("/account/image", requireUser, async function (req, res) {
    res.json({ user: formatUser(await changePicture(req.user.id, null)) });
});

accountRouter.put("/account/email", requireUser, passwordLimit, async function (req, res) {
    const user = await changeEmail(req.user, validate(changeEmailSchema, req.body));

    if (user.email !== req.user.email) {
        emailAccountChange(req.user, "email");
        emailConfirmLink(user);
    }

    await endOtherSessions(req);
    res.json({ user: formatUser(user) });
});

// The admin account runs the store, so it cannot be deleted here
accountRouter.post("/account/delete", requireCustomer, passwordLimit, async function (req, res) {
    const { password } = validate(deleteAccountSchema, req.body);

    await deleteAccount(req.user, password);
    await endSession(req, res);
    res.status(204).end();
});

accountRouter.put("/account/password", requireUser, passwordLimit, async function (req, res) {
    await changePassword(req.user, validate(changePasswordSchema, req.body));
    emailAccountChange(req.user, "password");
    await endOtherSessions(req);
    res.status(204).end();
});
