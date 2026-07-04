import { Router } from "express";
import { db, reviewsTable, productsTable, usersTable } from "@workspace/db";
import { eq, avg, count } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../middlewares/auth";

const router = Router();

function mapReview(review: typeof reviewsTable.$inferSelect, user?: typeof usersTable.$inferSelect) {
  return {
    id: review.id,
    product_id: review.productId,
    user_id: review.userId,
    rating: review.rating,
    title: review.title,
    body: review.comment,
    verified_purchase: review.verified,
    helpful_votes: review.helpful,
    created_at: review.createdAt,
    ...(user ? { user: { id: user.id, name: user.name, avatar: user.avatar } } : {}),
  };
}

router.get("/products/:id/reviews", async (req, res): Promise<void> => {
  const productId = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const rows = await db
    .select({ review: reviewsTable, user: usersTable })
    .from(reviewsTable)
    .innerJoin(usersTable, eq(reviewsTable.userId, usersTable.id))
    .where(eq(reviewsTable.productId, productId));

  res.json(rows.map(({ review, user }) => mapReview(review, user)));
});

router.post("/products/:id/reviews", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const productId = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const { rating, title, body } = req.body;
  if (!rating || rating < 1 || rating > 5) { res.status(400).json({ error: "Rating 1-5 required" }); return; }

  const [review] = await db
    .insert(reviewsTable)
    .values({ productId, userId: req.user!.id, rating, title, comment: body })
    .returning();

  const [stats] = await db
    .select({ avgRating: avg(reviewsTable.rating), cnt: count(reviewsTable.id) })
    .from(reviewsTable)
    .where(eq(reviewsTable.productId, productId));

  await db.update(productsTable).set({
    rating: parseFloat(String(stats.avgRating ?? 0)),
    reviewCount: Number(stats.cnt),
  }).where(eq(productsTable.id, productId));

  res.status(201).json(mapReview(review));
});

export default router;
