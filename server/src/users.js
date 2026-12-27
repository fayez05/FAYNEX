/* ==================================================
   USERS
================================================== */

import { Prisma } from "@prisma/client";
import { z } from "zod";
import { db } from "./db.js";
import { ApiError } from "./errors.js";
import { deleteImage, saveImage } from "./images.js";
import { hashPassword, isCorrectPassword } from "./passwords.js";


/* ==================== Data Rules ==================== */

const requiredText = message => z.string(message).trim().min(1, message).max(100);

export const emailRule = z.string("Please enter your email.").trim().toLowerCase()
    .pipe(z.email("Please enter a valid email address.").max(200));

// The same rule as the forms, e.g. 0791234567 or +962791234567
export const phoneRule = z.string("Please enter your phone number.").trim()
    .regex(/^(07[789]\d{7}|\+9627[789]\d{7})$/, "Please enter a valid Jordanian phone number.");

// Spaces around a password are usually a copy mistake
export const passwordRule = z.string("Please enter a password.").trim()
    .min(8, "The password must have at least 8 characters.")
    .max(200, "The password is too long.");

export const profileSchema = z.object({
    firstName: requiredText("Please enter your first name."),
    lastName: requiredText("Please enter your last name."),
    phone: phoneRule
});

const languageRule = z.enum(["en", "ar"], "Please choose a language.");

export const languageSchema = z.object({ language: languageRule });

export const registerSchema = profileSchema.extend({
    email: emailRule,
    password: passwordRule,
    language: languageRule.default("en")
});

export const loginSchema = z.object({
    email: z.string("Please enter your email.").trim().toLowerCase(),
    password: z.string("Please enter your password.").max(200),
    // Keep the login after the browser closes
    remember: z.boolean().default(false)
});

const currentPasswordRule = z.string("Please enter your current password.").max(200);

export const changePasswordSchema = z.object({
    currentPassword: currentPasswordRule,
    newPassword: passwordRule
});

export const changeEmailSchema = z.object({
    currentPassword: currentPasswordRule,
    email: emailRule
});

export const deleteAccountSchema = z.object({ password: currentPasswordRule });


/* ==================== Shape for the Website ==================== */

// The password hash never leaves the server
export function formatUser(user) {
    return {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        image: user.image,
        language: user.language,
        isAdmin: user.role === "Admin",
        createdAt: user.createdAt
    };
}


/* ==================== Create and Edit ==================== */

// The database makes sure that every email has one account
async function saveUser(save) {
    try {
        return await save();
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
            throw new ApiError(409, "EMAIL_USED", "This email is already used by another account.");
        }

        throw error;
    }
}

export async function createUser({ password, ...profile }) {

    const passwordHash = await hashPassword(password);

    return saveUser(() => db.user.create({ data: { ...profile, passwordHash } }));
}

export function updateUser(id, profile) {
    return saveUser(() => db.user.update({ where: { id }, data: profile }));
}

// Links that were sent before must not change the password anymore
function deleteResetLink(userId) {
    return db.passwordReset.deleteMany({ where: { userId } });
}

async function checkCurrentPassword(user, password) {
    if (!await isCorrectPassword(password, user.passwordHash)) {
        throw new ApiError(400, "WRONG_PASSWORD", "The current password is incorrect.");
    }
}

export async function changeEmail(user, { currentPassword, email }) {

    await checkCurrentPassword(user, currentPassword);
    await deleteResetLink(user.id);

    return updateUser(user.id, { email });
}

export async function changePassword(user, { currentPassword, newPassword }) {

    await checkCurrentPassword(user, currentPassword);
    await deleteResetLink(user.id);

    await db.user.update({
        where: { id: user.id },
        data: { passwordHash: await hashPassword(newPassword) }
    });
}


/* ==================== Picture ==================== */

// data: the new picture, or null to remove it.
// Every account has one picture, so the old one is deleted.
export function changePicture(userId, data) {
    return db.$transaction(async function (transaction) {

        // Two uploads at the same moment wait for each other
        const [{ image: oldImage }] = await transaction.$queryRaw`
            SELECT "image" FROM "User" WHERE "id" = ${userId} FOR UPDATE`;

        const image = data ? await saveImage(data, transaction) : "";

        await deleteImage(oldImage, transaction);

        return transaction.user.update({ where: { id: userId }, data: { image } });
    });
}


/* ==================== Delete an Account ==================== */

const hasOpenOrders = () => new ApiError(409, "OPEN_ORDERS",
    "You have an order that has not arrived yet. Cancel it or wait until it is delivered.");

// Old orders stay for the sales numbers, without the customer.
// The database deletes the sessions, cart, wishlist, and reviews.
export async function deleteAccount(user, password) {

    await checkCurrentPassword(user, password);

    try {
        await db.$transaction(async function (transaction) {

            const openOrders = await transaction.order.count({
                where: { userId: user.id, status: { notIn: ["Delivered", "Cancelled"] } }
            });

            if (openOrders > 0) {
                throw hasOpenOrders();
            }

            await transaction.order.updateMany({
                where: { userId: user.id },
                data: {
                    userId: null,
                    firstName: "Deleted",
                    lastName: "Customer",
                    email: "",
                    phone: "",
                    streetAddress: "",
                    apartment: "",
                    zipCode: ""
                }
            });

            const { image } = await transaction.user.delete({ where: { id: user.id } });

            await deleteImage(image, transaction);
        });
    } catch (error) {

        // A new order was placed in another tab at the same moment
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
            throw hasOpenOrders();
        }

        throw error;
    }
}


/* ==================== First Admin ==================== */

// If a customer already uses this email, the account gets the new password
// and is logged out everywhere. So nobody becomes admin by registering first.
export async function createFirstAdmin(email, password) {

    const account = { passwordHash: await hashPassword(password), role: "Admin" };

    await db.user.upsert({
        where: { email },
        create: { email, firstName: "Store", lastName: "Admin", phone: "", ...account },
        update: { ...account, sessions: { deleteMany: {} } }
    });
}


/* ==================== Log In ==================== */

const unusedHash = await hashPassword("nobody has this password");

export async function checkLogin({ email, password }) {

    const user = await db.user.findUnique({ where: { email } });

    // Check a hash even without an account. If the answer was faster,
    // it would show which emails have an account.
    const isCorrect = await isCorrectPassword(password, user?.passwordHash ?? unusedHash);

    if (!user || !isCorrect) {
        throw new ApiError(401, "LOGIN_FAILED", "The email or password is incorrect.");
    }

    return user;
}


/* ==================== Customers ==================== */

export async function getCustomers() {

    const users = await db.user.findMany({
        where: { role: "Customer" },
        orderBy: { createdAt: "asc" }
    });

    return users.map(formatUser);
}
