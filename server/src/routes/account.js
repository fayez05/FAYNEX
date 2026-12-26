import express, { Router } from "express";
import { validate } from "../errors.js";
import { loginAddressLimit, loginLimit, passwordLimit, pictureLimit, registerLimit } from "../limits.js";
import { endOtherSessions, endSession, requireCustomer, requireUser, startSession } from "../sessions.js";
import {
    changeEmail, changeEmailSchema, changePassword, changePasswordSchema, changePicture,
    checkLogin, createUser, deleteAccount, deleteAccountSchema, formatUser,
    loginSchema, profileSchema, registerSchema, updateUser
} from "../users.js";

export const accountRouter = Router();


/* ==================== Register, Log In, Log Out ==================== */

accountRouter.post("/auth/register", registerLimit, async function (req, res) {
    const user = await createUser(validate(registerSchema, req.body));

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


/* ==================== My Account ==================== */

accountRouter.get("/account", requireUser, function (req, res) {
    res.json({ user: formatUser(req.user) });
});

accountRouter.put("/account", requireUser, async function (req, res) {
    const user = await updateUser(req.user.id, validate(profileSchema, req.body));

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
    await endOtherSessions(req);
    res.status(204).end();
});
