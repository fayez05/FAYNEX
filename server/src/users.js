/* ==================================================
   USERS
================================================== */

import { Prisma } from "@prisma/client";
import { z } from "zod";
import { db } from "./db.js";
import { ApiError } from "./errors.js";
import { hashPassword, isCorrectPassword } from "./passwords.js";


/* ==================== Data Rules ==================== */

const requiredText = message => z.string(message).trim().min(1, message).max(100);

export const emailRule = z.string("Please enter your email.").trim().toLowerCase()
    .pipe(z.email("Please enter a valid email address.").max(200));

// The same rule as the forms, e.g. 0791234567 or +962791234567
export const phoneRule = z.string("Please enter your phone number.").trim()
    .regex(/^(07[789]\d{7}|\+9627[789]\d{7})$/, "Please enter a valid Jordanian phone number.");

// Spaces around a password are usually a copy mistake
const passwordRule = z.string("Please enter a password.").trim()
    .min(8, "The password must have at least 8 characters.")
    .max(200, "The password is too long.");

export const profileSchema = z.object({
    firstName: requiredText("Please enter your first name."),
    lastName: requiredText("Please enter your last name."),
    email: emailRule,
    phone: phoneRule
});

export const registerSchema = profileSchema.extend({ password: passwordRule });

export const loginSchema = z.object({
    email: z.string("Please enter your email.").trim().toLowerCase(),
    password: z.string("Please enter your password.").max(200),
    // Keep the login after the browser closes
    remember: z.boolean().default(false)
});

export const changePasswordSchema = z.object({
    currentPassword: z.string("Please enter your current password.").max(200),
    newPassword: passwordRule
});


/* ==================== Shape for the Website ==================== */

// The password hash never leaves the server
export function formatUser(user) {
    return {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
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

export async function changePassword(user, { currentPassword, newPassword }) {

    if (!await isCorrectPassword(currentPassword, user.passwordHash)) {
        throw new ApiError(400, "WRONG_PASSWORD", "The current password is incorrect.");
    }

    await db.user.update({
        where: { id: user.id },
        data: { passwordHash: await hashPassword(newPassword) }
    });
}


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
