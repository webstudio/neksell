import { Router } from "express";
import { db, wishlistsTable, productsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../middlewares/auth";

const router = Router();

router.get("/wishlist", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const items = await db.select().from(wishlistsTable).where(eq(wishlistsTable.userId, req.user!.id));
  const enriched = await Promise.all(
    items.map(async (item) => {
      const [product] = await db.select().from(productsTable).where(eq(productsTable.id, item.productId));
      return { ...item, product };
    })
  );
  res.json(enriched);
});

router.post("/wishlist", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const { product_id } = req.body;
  if (!product_id) { res.status(400).json({ error: "product_id required" }); return; }

  const [existing] = await db
    .select()
    .from(wishlistsTable)
    .where(and(eq(wishlistsTable.userId, req.user!.id), eq(wishlistsTable.productId, product_id)));
  if (existing) { res.status(409).json({ error: "Already in wishlist" }); return; }

  const [item] = await db.insert(wishlistsTable).values({ userId: req.user!.id, productId: product_id }).returning();
  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, product_id));
  res.status(201).json({ ...item, product });
});

router.delete("/wishlist/:productId", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const productId = parseInt(Array.isArray(req.params.productId) ? req.params.productId[0] : req.params.productId, 10);
  await db.delete(wishlistsTable).where(and(eq(wishlistsTable.userId, req.user!.id), eq(wishlistsTable.productId, productId)));
  res.json({ message: "Removed from wishlist" });
});

export default router;
