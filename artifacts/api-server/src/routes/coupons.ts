import { Router } from "express";
import { db, couponsTable, sellersTable } from "@workspace/db";
import { eq, isNull, and, or, gt } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth";
import type { AuthRequest } from "../middlewares/auth";

const router = Router();

const mapCoupon = (c: typeof couponsTable.$inferSelect) => ({
  id: c.id, code: c.code, description: c.description,
  discount_type: c.discountType, discount_value: c.discountValue,
  min_order_amount: c.minOrderAmount, max_discount: c.maxDiscount,
  is_active: c.isActive, expires_at: c.expiresAt,
  seller_id: c.sellerId, usage_count: c.usageCount, max_uses: c.maxUses,
  created_at: c.createdAt,
});

/* ── Public: active promotions ── */
router.get("/coupons/active", async (_req, res): Promise<void> => {
  const now = new Date();
  const coupons = await db.select().from(couponsTable)
    .where(and(
      eq(couponsTable.isActive, true),
      isNull(couponsTable.sellerId),
      or(isNull(couponsTable.expiresAt), gt(couponsTable.expiresAt, now))
    ));
  res.json({ coupons: coupons.map(mapCoupon) });
});

/* ── Admin: full CRUD ── */
router.get("/admin/coupons", requireAuth, requireRole("admin"), async (_req, res): Promise<void> => {
  const coupons = await db.select().from(couponsTable).orderBy(couponsTable.id);
  res.json({ coupons: coupons.map(mapCoupon) });
});

router.post("/admin/coupons", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const { code, description, discount_type, discount_value, min_order_amount, max_discount, is_active, expires_at, max_uses } = req.body;
  const [coupon] = await db.insert(couponsTable).values({
    code: code.toUpperCase().trim(),
    description: description ?? null,
    discountType: discount_type ?? "percentage",
    discountValue: discount_value,
    minOrderAmount: min_order_amount ?? null,
    maxDiscount: max_discount ?? null,
    isActive: is_active ?? true,
    expiresAt: expires_at ? new Date(expires_at) : null,
    sellerId: null,
    maxUses: max_uses ?? null,
  }).returning();
  res.status(201).json(mapCoupon(coupon));
});

router.patch("/admin/coupons/:id", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);
  const { code, description, discount_type, discount_value, min_order_amount, max_discount, is_active, expires_at, max_uses } = req.body;
  const updates: Record<string, unknown> = {};
  if (code !== undefined) updates.code = (code as string).toUpperCase().trim();
  if (description !== undefined) updates.description = description;
  if (discount_type !== undefined) updates.discountType = discount_type;
  if (discount_value !== undefined) updates.discountValue = discount_value;
  if (min_order_amount !== undefined) updates.minOrderAmount = min_order_amount;
  if (max_discount !== undefined) updates.maxDiscount = max_discount;
  if (is_active !== undefined) updates.isActive = is_active;
  if (expires_at !== undefined) updates.expiresAt = expires_at ? new Date(expires_at) : null;
  if (max_uses !== undefined) updates.maxUses = max_uses;
  const [coupon] = await db.update(couponsTable).set(updates).where(eq(couponsTable.id, id)).returning();
  if (!coupon) { res.status(404).json({ error: "Coupon not found" }); return; }
  res.json(mapCoupon(coupon));
});

router.delete("/admin/coupons/:id", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);
  await db.delete(couponsTable).where(eq(couponsTable.id, id));
  res.json({ message: "Coupon deleted" });
});

/* ── Seller: manage their own coupons ── */
router.get("/seller/coupons", requireAuth, requireRole("seller"), async (req: AuthRequest, res): Promise<void> => {
  const [seller] = await db.select().from(sellersTable).where(eq(sellersTable.userId, req.user!.id));
  if (!seller) { res.status(404).json({ error: "Seller profile not found" }); return; }
  const coupons = await db.select().from(couponsTable).where(eq(couponsTable.sellerId, seller.id));
  res.json({ coupons: coupons.map(mapCoupon) });
});

router.post("/seller/coupons", requireAuth, requireRole("seller"), async (req: AuthRequest, res): Promise<void> => {
  const [seller] = await db.select().from(sellersTable).where(eq(sellersTable.userId, req.user!.id));
  if (!seller) { res.status(404).json({ error: "Seller profile not found" }); return; }
  const { code, description, discount_type, discount_value, min_order_amount, max_discount, is_active, expires_at, max_uses } = req.body;
  const [coupon] = await db.insert(couponsTable).values({
    code: (code as string).toUpperCase().trim(),
    description: description ?? null,
    discountType: discount_type ?? "percentage",
    discountValue: discount_value,
    minOrderAmount: min_order_amount ?? null,
    maxDiscount: max_discount ?? null,
    isActive: is_active ?? true,
    expiresAt: expires_at ? new Date(expires_at) : null,
    sellerId: seller.id,
    maxUses: max_uses ?? null,
  }).returning();
  res.status(201).json(mapCoupon(coupon));
});

router.delete("/seller/coupons/:id", requireAuth, requireRole("seller"), async (req: AuthRequest, res): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);
  const [seller] = await db.select().from(sellersTable).where(eq(sellersTable.userId, req.user!.id));
  if (!seller) { res.status(404).json({ error: "Seller profile not found" }); return; }
  const [existing] = await db.select().from(couponsTable).where(eq(couponsTable.id, id));
  if (!existing || existing.sellerId !== seller.id) { res.status(403).json({ error: "Not authorized" }); return; }
  await db.delete(couponsTable).where(eq(couponsTable.id, id));
  res.json({ message: "Coupon deleted" });
});

export default router;
