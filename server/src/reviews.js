/* ==================================================
   REVIEWS
================================================== */

import { z } from "zod";
import { db } from "./db.js";
import { ApiError } from "./errors.js";

export const reviewSchema = z.object({
    rating: z.int("Please choose a rating from 1 to 5 stars.")
        .min(1, "Please choose a rating from 1 to 5 stars.")
        .max(5, "Please choose a rating from 1 to 5 stars."),
    comment: z.string("Please write at least 5 characters.").trim()
        .min(5, "Please write at least 5 characters.")
        .max(1000, "Please write less than 1000 characters.")
});

export async function getReviews() {

    const reviews = await db.review.findMany({
        include: { user: { select: { firstName: true, lastName: true } } },
        orderBy: { updatedAt: "desc" }
    });

    return reviews.map(function (review) {
        return {
            productId: review.productId,
            userId: review.userId,
            userName: `${review.user.firstName} ${review.user.lastName}`,
            rating: review.rating,
            comment: review.comment,
            verified: review.verified,
            date: review.updatedAt
        };
    });
}

export async function saveReview(userId, productId, { rating, comment }) {

    const product = await db.product.findFirst({ where: { id: productId, status: "Active" } });

    if (!product) {
        throw new ApiError(404, "NOT_FOUND", "This product does not exist.");
    }

    // The server checks the orders, the customer cannot send this
    const orderCount = await db.order.count({
        where: { userId, status: { not: "Cancelled" }, items: { some: { productId } } }
    });

    const review = { rating, comment, verified: orderCount > 0 };

    await db.review.upsert({
        where: { userId_productId: { userId, productId } },
        create: { userId, productId, ...review },
        update: review
    });
}

export async function deleteReview(userId, productId) {
    await db.review.deleteMany({ where: { userId, productId } });
}
