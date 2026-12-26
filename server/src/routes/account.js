import { Router } from "express";
import { validate } from "../errors.js";
import { loginAddressLimit, loginLimit, passwordLimit, registerLimit } from "../limits.js";
import { endOtherSessions, endSession, requireUser, startSession } from "../sessions.js";
import {
    changePassword, changePasswordSchema, checkLogin, createUser, formatUser,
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

accountRouter.put("/account/password", requireUser, passwordLimit, async function (req, res) {
    await changePassword(req.user, validate(changePasswordSchema, req.body));
    await endOtherSessions(req);
    res.status(204).end();
});
