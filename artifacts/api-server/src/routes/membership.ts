import { Router } from "express";
import { db, membershipPlansTable, sellerMembershipsTable, sellersTable, walletsTable, walletTransactionsTable, usersTable } from "@workspace/db";
import { eq, and, desc, sql } from "drizzle-orm";
import { requireAuth, requireRole, type AuthRequest } from "../middlewares/auth";

const router = Router();
const admin = [requireAuth, requireRole("admin")] as const;
const auth = [requireAuth] as const;

function mapPlan(p: typeof membershipPlansTable.$inferSelect) {
  return {
    id: p.id, name: p.name, slug: p.slug, description: p.description,
    price: p.price, currency: p.currency, interval: p.interval,
    features: p.features ? JSON.parse(p.features) : [],
    is_active: p.isActive, trial_days: p.trialDays,
    max_products: p.maxProducts, commission_rate: p.commissionRate,
    badge: p.badge, sort_order: p.sortOrder,
    created_at: p.createdAt, updated_at: p.updatedAt,
  };
}

function mapMembership(m: typeof sellerMembershipsTable.$inferSelect) {
  return {
    id: m.id, seller_id: m.sellerId, user_id: m.userId,
    plan_id: m.planId, plan_name: m.planName, status: m.status,
    start_date: m.startDate, end_date: m.endDate,
    auto_renew: m.autoRenew, amount_paid: m.amountPaid,
    currency: m.currency, payment_method: m.paymentMethod,
    cancelled_at: m.cancelledAt,
    created_at: m.createdAt, updated_at: m.updatedAt,
  };
}

/* ─── PUBLIC ─────────────────────────────────────── */

router.get("/membership/plans", async (_req, res): Promise<void> => {
  const plans = await db
    .select()
    .from(membershipPlansTable)
    .where(eq(membershipPlansTable.isActive, true))
    .orderBy(membershipPlansTable.sortOrder);
  res.json({ plans: plans.map(mapPlan) });
});

/* ─── SELLER ─────────────────────────────────────── */

/* Get current seller's active membership */
router.get("/seller/membership", ...auth, async (req: AuthRequest, res): Promise<void> => {
  const [seller] = await db.select().from(sellersTable).where(eq(sellersTable.userId, req.user!.id));
  if (!seller) { res.status(404).json({ error: "Seller profile not found" }); return; }

  const [membership] = await db
    .select()
    .from(sellerMembershipsTable)
    .where(and(eq(sellerMembershipsTable.sellerId, seller.id), eq(sellerMembershipsTable.status, "active")))
    .orderBy(desc(sellerMembershipsTable.createdAt))
    .limit(1);

  res.json({ membership: membership ? mapMembership(membership) : null });
});

/* Membership history */
router.get("/seller/membership/history", ...auth, async (req: AuthRequest, res): Promise<void> => {
  const [seller] = await db.select().from(sellersTable).where(eq(sellersTable.userId, req.user!.id));
  if (!seller) { res.status(404).json({ error: "Seller profile not found" }); return; }

  const history = await db
    .select()
    .from(sellerMembershipsTable)
    .where(eq(sellerMembershipsTable.sellerId, seller.id))
    .orderBy(desc(sellerMembershipsTable.createdAt));

  res.json({ history: history.map(mapMembership) });
});

/* Subscribe / upgrade to a plan */
router.post("/seller/membership/subscribe", ...auth, async (req: AuthRequest, res): Promise<void> => {
  const { plan_id, payment_method } = req.body as { plan_id: number; payment_method?: string };
  if (!plan_id) { res.status(400).json({ error: "plan_id required" }); return; }

  const [seller] = await db.select().from(sellersTable).where(eq(sellersTable.userId, req.user!.id));
  if (!seller) { res.status(404).json({ error: "Seller profile not found" }); return; }

  const [plan] = await db.select().from(membershipPlansTable).where(eq(membershipPlansTable.id, plan_id));
  if (!plan || !plan.isActive) { res.status(404).json({ error: "Plan not found or inactive" }); return; }

  // Cancel existing active membership
  await db.update(sellerMembershipsTable)
    .set({ status: "cancelled", cancelledAt: new Date(), updatedAt: new Date() })
    .where(and(eq(sellerMembershipsTable.sellerId, seller.id), eq(sellerMembershipsTable.status, "active")));

  // Calculate end date
  const startDate = new Date();
  const endDate = new Date(startDate);
  if (plan.interval === "yearly") {
    endDate.setFullYear(endDate.getFullYear() + 1);
  } else {
    endDate.setMonth(endDate.getMonth() + 1);
  }

  const [membership] = await db.insert(sellerMembershipsTable).values({
    sellerId: seller.id,
    userId: req.user!.id,
    planId: plan.id,
    planName: plan.name,
    status: "active",
    startDate,
    endDate,
    amountPaid: plan.price,
    currency: plan.currency,
    paymentMethod: payment_method ?? "wallet",
  }).returning();

  // Update seller's membership_plan text field
  await db.update(sellersTable)
    .set({ membershipPlan: plan.slug })
    .where(eq(sellersTable.id, seller.id));

  // Deduct from wallet if payment_method is wallet
  if (plan.price > 0) {
    let [wallet] = await db.select().from(walletsTable).where(eq(walletsTable.userId, req.user!.id));
    if (!wallet) {
      [wallet] = await db.insert(walletsTable).values({ userId: req.user!.id }).returning();
    }
    await db.insert(walletTransactionsTable).values({
      walletId: wallet.id,
      type: "membership_fee",
      amount: -plan.price,
      currency: plan.currency,
      description: `Membership: ${plan.name}`,
      status: "completed",
      referenceId: `membership_${membership.id}`,
    });
    await db.update(walletsTable)
      .set({ availableBalance: sql`${walletsTable.availableBalance} - ${plan.price}`, updatedAt: new Date() })
      .where(eq(walletsTable.id, wallet.id));
  }

  res.status(201).json(mapMembership(membership));
});

/* Cancel membership */
router.put("/seller/membership/cancel", ...auth, async (req: AuthRequest, res): Promise<void> => {
  const [seller] = await db.select().from(sellersTable).where(eq(sellersTable.userId, req.user!.id));
  if (!seller) { res.status(404).json({ error: "Seller profile not found" }); return; }

  await db.update(sellerMembershipsTable)
    .set({ status: "cancelled", cancelledAt: new Date(), autoRenew: false, updatedAt: new Date() })
    .where(and(eq(sellerMembershipsTable.sellerId, seller.id), eq(sellerMembershipsTable.status, "active")));

  await db.update(sellersTable)
    .set({ membershipPlan: null })
    .where(eq(sellersTable.id, seller.id));

  res.json({ message: "Membership cancelled" });
});

/* ─── ADMIN ─────────────────────────────────────── */

router.get("/admin/membership-plans", ...admin, async (_req, res): Promise<void> => {
  const plans = await db.select().from(membershipPlansTable).orderBy(membershipPlansTable.sortOrder);
  res.json({ plans: plans.map(mapPlan) });
});

router.post("/admin/membership-plans", ...admin, async (req, res): Promise<void> => {
  const b = req.body as Record<string, unknown>;
  const [plan] = await db.insert(membershipPlansTable).values({
    name: b.name as string,
    slug: (b.slug as string) || (b.name as string).toLowerCase().replace(/\s+/g, "-"),
    description: (b.description as string) ?? null,
    price: Number(b.price ?? 0),
    currency: (b.currency as string) ?? "USD",
    interval: (b.interval as string) ?? "monthly",
    features: b.features ? JSON.stringify(b.features) : null,
    isActive: b.is_active !== false,
    trialDays: Number(b.trial_days ?? 0),
    maxProducts: b.max_products ? Number(b.max_products) : null,
    commissionRate: b.commission_rate ? Number(b.commission_rate) : null,
    badge: (b.badge as string) ?? null,
    sortOrder: Number(b.sort_order ?? 0),
  }).returning();
  res.status(201).json(mapPlan(plan));
});

router.put("/admin/membership-plans/:id", ...admin, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);
  const b = req.body as Record<string, unknown>;
  const updates: Record<string, unknown> = { updatedAt: new Date() };
  if (b.name !== undefined) updates.name = b.name;
  if (b.slug !== undefined) updates.slug = b.slug;
  if (b.description !== undefined) updates.description = b.description;
  if (b.price !== undefined) updates.price = Number(b.price);
  if (b.currency !== undefined) updates.currency = b.currency;
  if (b.interval !== undefined) updates.interval = b.interval;
  if (b.features !== undefined) updates.features = JSON.stringify(b.features);
  if (b.is_active !== undefined) updates.isActive = b.is_active;
  if (b.trial_days !== undefined) updates.trialDays = Number(b.trial_days);
  if (b.max_products !== undefined) updates.maxProducts = b.max_products ? Number(b.max_products) : null;
  if (b.commission_rate !== undefined) updates.commissionRate = b.commission_rate ? Number(b.commission_rate) : null;
  if (b.badge !== undefined) updates.badge = b.badge;
  if (b.sort_order !== undefined) updates.sortOrder = Number(b.sort_order);
  const [plan] = await db.update(membershipPlansTable).set(updates).where(eq(membershipPlansTable.id, id)).returning();
  if (!plan) { res.status(404).json({ error: "Not found" }); return; }
  res.json(mapPlan(plan));
});

router.delete("/admin/membership-plans/:id", ...admin, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);
  await db.delete(membershipPlansTable).where(eq(membershipPlansTable.id, id));
  res.json({ message: "Deleted" });
});

/* All seller memberships */
router.get("/admin/memberships", ...admin, async (_req, res): Promise<void> => {
  const rows = await db
    .select({
      membership: sellerMembershipsTable,
      seller: { id: sellersTable.id, businessName: sellersTable.businessName },
      user: { id: usersTable.id, name: usersTable.name, email: usersTable.email },
    })
    .from(sellerMembershipsTable)
    .leftJoin(sellersTable, eq(sellerMembershipsTable.sellerId, sellersTable.id))
    .leftJoin(usersTable, eq(sellerMembershipsTable.userId, usersTable.id))
    .orderBy(desc(sellerMembershipsTable.createdAt));

  res.json({
    memberships: rows.map(({ membership, seller, user }) => ({
      ...mapMembership(membership),
      seller_name: seller?.businessName ?? null,
      user_name: user?.name ?? null,
      user_email: user?.email ?? null,
    })),
  });
});

/* Force-cancel a seller membership */
router.patch("/admin/memberships/:id", ...admin, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);
  const { status } = req.body as { status: string };
  const [membership] = await db.update(sellerMembershipsTable)
    .set({ status, updatedAt: new Date(), ...(status === "cancelled" ? { cancelledAt: new Date() } : {}) })
    .where(eq(sellerMembershipsTable.id, id))
    .returning();
  if (!membership) { res.status(404).json({ error: "Not found" }); return; }
  res.json(mapMembership(membership));
});

export default router;
