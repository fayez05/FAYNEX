/* ==================================================
   CATEGORIES
================================================== */

import { Prisma } from "@prisma/client";
import { z } from "zod";
import { imageRule } from "./admin-products.js";
import { saveToAuditLog } from "./audit-log.js";
import { db } from "./db.js";
import { ApiError } from "./errors.js";
import { createId } from "./ids.js";

const cardFields = { id: true, name: true, icon: true, image: true, description: true };

export const categorySchema = z.object({
    name: z.string("Please enter the category name.").trim()
        .min(1, "Please enter the category name.").max(50, "The category name is too long."),
    description: z.string().trim().max(200, "The description is too long.").default(""),
    // A name of a Font Awesome icon
    icon: z.string("Please choose an icon.").regex(/^fa-[a-z0-9-]{1,40}$/, "Please choose an icon."),
    image: imageRule
});


/* ==================== Read ==================== */

export function getCategories() {
    return db.category.findMany({ select: cardFields, orderBy: { position: "asc" } });
}


/* ==================== Add and Delete ==================== */

const usedName = () => new ApiError(409, "CATEGORY_USED", "There is already a category with this name.");

export async function addCategory(adminId, form) {
    try {
        return await db.$transaction(async function (transaction) {

            const categories = await transaction.category.findMany();

            if (categories.some(({ name }) => name.toLowerCase() === form.name.toLowerCase())) {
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

export async function deleteCategory(adminId, id) {
    try {
        await db.$transaction(async function (transaction) {

            const { name } = await transaction.category.delete({ where: { id } });

            await saveToAuditLog(transaction, adminId, "category.delete", id, { name: { from: name, to: null } });
        });
    } catch (error) {

        if (error instanceof Prisma.PrismaClientKnownRequestError) {

            if (error.code === "P2025") {
                throw new ApiError(404, "NOT_FOUND", "This category does not exist.");
            }

            // The database never leaves a product without a category
            if (error.code === "P2003") {
                throw new ApiError(409, "CATEGORY_HAS_PRODUCTS",
                    "This category still has products. Move them to another category or delete them first.");
            }
        }

        throw error;
    }
}
