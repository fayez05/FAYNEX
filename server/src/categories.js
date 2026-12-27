/* ==================================================
   CATEGORIES
================================================== */

import { Prisma } from "@prisma/client";
import { z } from "zod";
import { imageRule } from "./admin-products.js";
import { getChanges, saveToAuditLog } from "./audit-log.js";
import { db } from "./db.js";
import { ApiError } from "./errors.js";
import { createId } from "./ids.js";

const cardFields = { id: true, name: true, icon: true, image: true, description: true, translations: true };

export const categorySchema = z.object({
    name: z.string("errors.categoryNameRequired").trim()
        .min(1, "errors.categoryNameRequired").max(50, "errors.categoryNameTooLong"),
    description: z.string().trim().max(200, "errors.descriptionTooLong").default(""),
    // A name of a Font Awesome icon
    icon: z.string("errors.iconRequired").regex(/^fa-[a-z0-9-]{1,40}$/, "errors.iconRequired"),
    image: imageRule,
    translations: z.object({
        ar: z.object({
            name: z.string("errors.arabicRequired").trim()
                .min(1, "errors.arabicRequired").max(50, "errors.categoryNameTooLong"),
            description: z.string().trim().max(200, "errors.descriptionTooLong").default("")
        }, "errors.arabicRequired")
    }, "errors.arabicRequired")
// The description is optional, but not in one language only
}).refine(({ description, translations }) => !description === !translations.ar.description, "errors.arabicRequired");


/* ==================== Read ==================== */

export function getCategories() {
    return db.category.findMany({ select: cardFields, orderBy: { position: "asc" } });
}


/* ==================== Add, Edit, and Delete ==================== */

const usedName = () => new ApiError(409, "CATEGORY_USED", "errors.usedCategory");
const notFound = () => new ApiError(404, "NOT_FOUND", "errors.categoryNotFound");

// Nobody can tell two categories with the same name apart, in any language
function isUsed(category, form) {
    const getNames = ({ name, translations }) => [name, translations.ar?.name ?? ""].map(text => text.toLowerCase());
    const [name, arabicName] = getNames(form);
    const [usedName, usedArabicName] = getNames(category);

    return name === usedName || arabicName === usedArabicName;
}

export async function addCategory(adminId, form) {
    try {
        return await db.$transaction(async function (transaction) {

            const categories = await transaction.category.findMany();

            if (categories.some(category => isUsed(category, form))) {
                throw usedName();
            }

            const id = createId(form.name, "category", categories.map(category => category.id));
            const position = Math.max(0, ...categories.map(category => category.position)) + 1;

            await saveToAuditLog(transaction, adminId, "category.add", id, { name: { from: null, to: form.name } });

            return transaction.category.create({ data: { ...form, id, position }, select: cardFields });
        });
    } catch (error) {

        // The same name was added in another tab at the same moment
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
            throw usedName();
        }

        throw error;
    }
}

export function editCategory(adminId, id, form) {
    return db.$transaction(async function (transaction) {

        const categories = await transaction.category.findMany({ select: cardFields });
        const oldCategory = categories.find(category => category.id === id);

        if (!oldCategory) {
            throw notFound();
        }

        if (categories.some(category => category !== oldCategory && isUsed(category, form))) {
            throw usedName();
        }

        await saveToAuditLog(transaction, adminId, "category.edit", id, getChanges(oldCategory, form));

        return transaction.category.update({ where: { id }, data: form, select: cardFields });
    });
}

export async function deleteCategory(adminId, id) {
    try {
        await db.$transaction(async function (transaction) {

            const { name } = await transaction.category.delete({ where: { id } });

            await saveToAuditLog(transaction, adminId, "category.delete", id, { name: { from: name, to: null } });
        });
    } catch (error) {

        if (error instanceof Prisma.PrismaClientKnownRequestError) {

            if (error.code === "P2025") {
                throw notFound();
            }

            // The database never leaves a product without a category
            if (error.code === "P2003") {
                throw new ApiError(409, "CATEGORY_HAS_PRODUCTS",
                    "errors.categoryHasProducts");
            }
        }

        throw error;
    }
}
