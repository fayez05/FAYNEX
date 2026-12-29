/* ==================================================
   REVIEWS
================================================== */

import { z } from "zod";
import { db } from "./db.js";
import { ApiError } from "./errors.js";

export const reviewSchema = z.object({
    rating: z.int("errors.ratingRequired")
        .min(1, "errors.ratingRequired")
        .max(5, "errors.ratingRequired"),
    // Stars without a comment are enough
    comment: z.string().trim().max(1000, "errors.commentTooLong").default("")
});

// For the stars of every product: { "iphone-17": { average: 4.5, count: 2 } }
export async function getRatings() {

    const ratings = await db.review.groupBy({ by: "productId", _avg: { rating: true }, _count: true });

    return Object.fromEntries(ratings.map(function ({ productId, _avg, _count }) {
        return [productId, { average: Math.round(_avg.rating * 10) / 10, count: _count }];
    }));
}

// Newest first. The id of a customer is never sent, only if the review is theirs.
export async function getProductReviews(productId, userId) {

    const reviews = await db.review.findMany({
        where: { productId },
        include: { user: { select: { firstName: true, lastName: true } } },
        orderBy: { updatedAt: "desc" }
    });

    return reviews.map(function (review) {
        return {
            isMine: review.userId === userId,
            userName: `${review.user.firstName} ${review.user.lastName}`,
            rating: review.rating,
            comment: review.comment,
            verified: review.verified,
            date: review.updatedAt
        };
    });
}

export function countUserReviews(userId) {
    return db.review.count({ where: { userId } });
}

export async function saveReview(userId, productId, { rating, comment }) {

    const product = await db.product.findFirst({ where: { id: productId, status: "Active" } });

    if (!product) {
        throw new ApiError(404, "NOT_FOUND", "errors.productNotFound");
    }

    // The server checks the orders, the customer cannot send this.
    // An order that did not arrive yet can still be cancelled.
    const orderCount = await db.order.count({
        where: { userId, status: "Delivered", items: { some: { productId } } }
    });

    if (orderCount === 0) {
        throw new ApiError(403, "NOT_BOUGHT", "errors.notBought");
    }

    const review = { rating, comment, verified: true };

    await db.review.upsert({
        where: { userId_productId: { userId, productId } },
        create: { userId, productId, ...review },
        update: review
    });
}

export async function deleteReview(userId, productId) {
    await db.review.deleteMany({ where: { userId, productId } });
}
