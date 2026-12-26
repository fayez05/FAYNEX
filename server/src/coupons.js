/* ==================================================
   COUPONS
   The list of codes is only for the admin. A customer
   sends a code, and gets its discount if it is correct.
================================================== */

import { Prisma } from "@prisma/client";
import { z } from "zod";
import { getChanges, saveToAuditLog } from "./audit-log.js";
import { db } from "./db.js";
import { ApiError } from "./errors.js";

const cleanCode = z.string("Please enter a coupon code.").trim().toUpperCase();

export const couponCodeSchema = z.object({ code: cleanCode.max(100) });

const usesError = "Enter a number from 1 to 100, or leave it empty for no limit.";

// null: no limit
const usesRule = z.int(usesError).min(1, usesError).max(100, usesError).nullable();

export const couponSchema = z.object({
    code: cleanCode.regex(/^[A-Z0-9]{3,20}$/, "Use 3 to 20 English letters and numbers for the code."),
    percent: z.int("Enter a discount from 1% to 90%.")
        .min(1, "Enter a discount from 1% to 90%.").max(90, "Enter a discount from 1% to 90%."),
    usesPerCustomer: usesRule.default(null)
});

export const couponEditSchema = z.object({ isActive: z.boolean(), usesPerCustomer: usesRule }).partial();

const notFound = () => new ApiError(404, "NOT_FOUND", "This coupon does not exist.");


/* ==================== Read ==================== */

export function getCoupons() {
    return db.coupon.findMany({ orderBy: { createdAt: "desc" } });
}

// A cancelled order gives the use back. A new coupon with the code of
// a deleted one starts from zero.
function countUses(transaction, coupon, userId) {
    return transaction.order.count({
        where: {
            userId,
            coupon: coupon.code,
            status: { not: "Cancelled" },
            createdAt: { gte: coupon.createdAt }
        }
    });
}

// A stopped coupon gets the same answer as a wrong one.
// userId: empty for a guest, who is checked with the order after the login
export async function getActiveCoupon(code, userId, transaction = db) {

    const coupon = await transaction.coupon.findUnique({ where: { code } });

    if (!coupon?.isActive) {
        throw new ApiError(400, "INVALID_COUPON", "This coupon code is not valid.");
    }

    const limit = coupon.usesPerCustomer;

    if (userId && limit && await countUses(transaction, coupon, userId) >= limit) {
        throw new ApiError(400, "INVALID_COUPON", limit === 1
            ? "You have already used this coupon."
            : `You have already used this coupon ${limit} times.`);
    }

    return { code: coupon.code, percent: coupon.percent };
}


/* ==================== Add, Edit, Delete ==================== */

export async function addCoupon(adminId, { code, ...data }) {
    try {
        return await db.$transaction(async function (transaction) {
            await saveToAuditLog(transaction, adminId, "coupon.add", code, getChanges({}, data));

            return transaction.coupon.create({ data: { code, ...data } });
        });
    } catch (error) {

        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
            throw new ApiError(409, "COUPON_USED", "There is already a coupon with this code.");
        }

        throw error;
    }
}

// changes: isActive, usesPerCustomer, or both
export function editCoupon(adminId, code, changes) {
    return db.$transaction(async function (transaction) {

        const oldCoupon = await transaction.coupon.findUnique({ where: { code } });

        if (!oldCoupon) {
            throw notFound();
        }

        const coupon = await transaction.coupon.update({ where: { code }, data: changes });

        await saveToAuditLog(transaction, adminId, "coupon.edit", code, getChanges(oldCoupon, coupon));

        return coupon;
    });
}

// Old orders keep the code and the discount
export async function deleteCoupon(adminId, code) {
    await db.$transaction(async function (transaction) {

        const { count } = await transaction.coupon.deleteMany({ where: { code } });

        if (count === 0) {
            throw notFound();
        }

        await saveToAuditLog(transaction, adminId, "coupon.delete", code);
    });
}
