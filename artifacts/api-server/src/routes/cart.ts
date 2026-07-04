import { Router } from "express";
import { db, cartsTable, productsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../middlewares/auth";

interface CartItem { product_id: number; quantity: number; variant_id?: number | null }

const router = Router();

async function getOrCreateCart(userId: number) {
  let [cart] = await db.select().from(cartsTable).where(eq(cartsTable.userId, userId));
  if (!cart) {
    [cart] = await db.insert(cartsTable).values({ userId, items: [] }).returning();
  }
  return cart;
}

router.get("/cart", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const cart = await getOrCreateCart(req.user!.id);
  const items = cart.items as CartItem[];
  let total = 0, itemCount = 0;
  const enriched = await Promise.all(
    items.map(async (item) => {
      const [product] = await db.select().from(productsTable).where(eq(productsTable.id, item.product_id));
      const lineTotal = (product?.price ?? 0) * item.quantity;
      total += lineTotal;
      itemCount += item.quantity;
      return { ...item, product, line_total: lineTotal };
    })
  );
  res.json({ ...cart, items: enriched, total, item_count: itemCount });
});

router.post("/cart", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const { product_id, quantity = 1 } = req.body;
  if (!product_id) { res.status(400).json({ error: "product_id required" }); return; }

  const cart = await getOrCreateCart(req.user!.id);
  const items = (cart.items as CartItem[]).slice();
  const existing = items.find((i) => i.product_id === product_id);
  const newQuantity = (existing?.quantity ?? 0) + quantity;

  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, product_id));
  if (product?.isB2b && product.moq && newQuantity < product.moq) {
    res.status(400).json({
      error: `This is a bulk (B2B) product with a minimum order quantity of ${product.moq} units.`,
      code: "MOQ_NOT_MET",
      moq: product.moq,
    });
    return;
  }

  if (existing) {
    existing.quantity = newQuantity;
  } else {
    items.push({ product_id, quantity });
  }

  const [updated] = await db.update(cartsTable).set({ items }).where(eq(cartsTable.id, cart.id)).returning();
  res.json(updated);
});

router.delete("/cart", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const cart = await getOrCreateCart(req.user!.id);
  await db.update(cartsTable).set({ items: [] }).where(eq(cartsTable.id, cart.id));
  res.json({ message: "Cart cleared" });
});

router.delete("/cart/:productId", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const productId = parseInt(Array.isArray(req.params.productId) ? req.params.productId[0] : req.params.productId, 10);
  const cart = await getOrCreateCart(req.user!.id);
  const items = (cart.items as CartItem[]).filter((i) => i.product_id !== productId);
  const [updated] = await db.update(cartsTable).set({ items }).where(eq(cartsTable.id, cart.id)).returning();
  res.json(updated);
});

export default router;
