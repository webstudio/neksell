import { Router } from "express";
import { db, usersTable, sellersTable, productsTable, ordersTable, adCampaignsTable, supportTicketsTable, affiliatesTable, affiliateLinksTable, affiliateEarningsTable } from "@workspace/db";
import { eq, sql, and, desc, ilike } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth";
import { recomputeSellerVerification } from "../lib/sellerVerification";

const router = Router();

router.get("/admin/users", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const page = parseInt(String(req.query.page || "1"), 10);
  const limit = parseInt(String(req.query.limit || "20"), 10);
  const offset = (page - 1) * limit;

  const conditions = [];
  if (req.query.role) conditions.push(eq(usersTable.role, String(req.query.role)));
  if (req.query.status) conditions.push(eq(usersTable.status, String(req.query.status)));

  const whereClause = conditions.length ? and(...conditions) : undefined;
  const [users, countResult] = await Promise.all([
    db.select({
        id: usersTable.id, email: usersTable.email, name: usersTable.name, phone: usersTable.phone,
        avatar: usersTable.avatar, role: usersTable.role, status: usersTable.status,
        countryCode: usersTable.countryCode, preferredCurrency: usersTable.preferredCurrency,
        createdAt: usersTable.createdAt,
        sellerId: sellersTable.id,
        sellerBusinessName: sellersTable.businessName,
      })
      .from(usersTable)
      .leftJoin(sellersTable, eq(sellersTable.userId, usersTable.id))
      .where(whereClause).limit(limit).offset(offset),
    db.select({ count: sql<number>`count(*)::int` }).from(usersTable).where(whereClause),
  ]);

  const mapped = users.map((u) => ({
    id: u.id, email: u.email, name: u.name, phone: u.phone, avatar: u.avatar,
    role: u.role, status: u.status, country_code: u.countryCode,
    preferred_currency: u.preferredCurrency, created_at: u.createdAt,
    seller_id: u.sellerId ?? null,
    seller_business_name: u.sellerBusinessName ?? null,
  }));

  res.json({ users: mapped, total: countResult[0]?.count ?? 0, page, limit });
});

router.patch("/admin/users/:id", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const { name, phone, avatar, status, role } = req.body;
  const updates: Record<string, unknown> = {};
  if (name !== undefined) updates.name = name;
  if (phone !== undefined) updates.phone = phone;
  if (avatar !== undefined) updates.avatar = avatar;
  if (status !== undefined) updates.status = status;
  if (role !== undefined) updates.role = role;

  const [user] = await db.update(usersTable).set(updates).where(eq(usersTable.id, id)).returning({
    id: usersTable.id, email: usersTable.email, name: usersTable.name, role: usersTable.role, status: usersTable.status, createdAt: usersTable.createdAt,
  });
  if (!user) { res.status(404).json({ error: "User not found" }); return; }
  res.json({ id: user.id, email: user.email, name: user.name, role: user.role, status: user.status, created_at: user.createdAt });
});

router.get("/admin/sellers", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const conditions = [];
  if (req.query.status) conditions.push(eq(sellersTable.status, String(req.query.status)));
  if (req.query.verified !== undefined) conditions.push(eq(sellersTable.verified, req.query.verified === "true"));
  const whereClause = conditions.length ? and(...conditions) : undefined;
  const [sellers, countResult] = await Promise.all([
    db.select().from(sellersTable).where(whereClause),
    db.select({ count: sql<number>`count(*)::int` }).from(sellersTable).where(whereClause),
  ]);
  const mapped = sellers.map((s) => ({
    id: s.id, user_id: s.userId, business_name: s.businessName,
    business_description: s.businessDescription, logo_url: s.logoUrl,
    banner_url: s.bannerUrl, country_code: s.countryCode, status: s.status,
    rating: s.rating, review_count: s.reviewCount, total_sales: s.totalSales,
    total_products: s.totalProducts, verified: s.verified, is_featured: s.isFeatured,
    joined_at: s.joinedAt, documents_status: s.documentsStatus,
  }));
  res.json({ sellers: mapped, total: countResult[0]?.count ?? 0 });
});

/* ── Admin: Seller detail + message ──────────────────────────────────────────── */
router.get("/admin/sellers/:id", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const id = parseInt(String(req.params.id), 10);
  const [row] = await db
    .select({ seller: sellersTable, user: usersTable })
    .from(sellersTable)
    .leftJoin(usersTable, eq(usersTable.id, sellersTable.userId))
    .where(eq(sellersTable.id, id));
  if (!row) { res.status(404).json({ error: "Seller not found" }); return; }
  const { seller, user } = row;
  res.json({
    id: seller.id, user_id: seller.userId,
    user_name: user?.name ?? "Unknown", user_email: user?.email ?? "", user_phone: user?.phone ?? null,
    business_name: seller.businessName, business_description: seller.businessDescription,
    logo_url: seller.logoUrl, banner_url: seller.bannerUrl, country_code: seller.countryCode,
    business_type: seller.businessType, tax_id: seller.taxId, membership_plan: seller.membershipPlan,
    status: seller.status, rating: seller.rating, review_count: seller.reviewCount,
    total_sales: seller.totalSales, total_products: seller.totalProducts,
    affiliate_commission_rate: seller.affiliateCommissionRate,
    verified: seller.verified, is_featured: seller.isFeatured,
    joined_at: seller.joinedAt, created_at: seller.createdAt,
    email_verified: user?.emailVerified ?? false, phone_verified: user?.phoneVerified ?? false,
    documents: seller.documents, documents_status: seller.documentsStatus,
    documents_rejection_reason: seller.documentsRejectionReason,
    documents_submitted_at: seller.documentsSubmittedAt, documents_reviewed_at: seller.documentsReviewedAt,
  });
});

router.post("/admin/sellers/:id/message", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const id = parseInt(String(req.params.id), 10);
  const { subject, message } = req.body;
  if (!subject || !message) { res.status(400).json({ error: "subject and message required" }); return; }
  const [seller] = await db.select().from(sellersTable).where(eq(sellersTable.id, id));
  if (!seller) { res.status(404).json({ error: "Seller not found" }); return; }
  await db.insert(supportTicketsTable).values({
    userId: seller.userId ?? undefined,
    subject,
    message,
    status: "open",
    priority: "normal",
    category: "admin_message",
    recipientType: "seller",
    sellerId: seller.id,
    senderRole: "admin",
  });
  res.json({ message: "Message sent to seller" });
});

router.post("/admin/sellers/:id/approve", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const [seller] = await db.update(sellersTable).set({ status: "active" }).where(eq(sellersTable.id, id)).returning();
  if (!seller) { res.status(404).json({ error: "Seller not found" }); return; }
  res.json({ message: "Seller activated" });
});

router.post("/admin/sellers/:id/reject", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const [seller] = await db.update(sellersTable).set({ status: "suspended" }).where(eq(sellersTable.id, id)).returning();
  if (!seller) { res.status(404).json({ error: "Seller not found" }); return; }
  res.json({ message: "Seller suspended" });
});

/* ── Admin: Review seller documents ──────────────────────────────────────────── */
router.post("/admin/sellers/:id/documents/approve", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const id = parseInt(String(req.params.id), 10);
  const [seller] = await db
    .update(sellersTable)
    .set({ documentsStatus: "approved", documentsRejectionReason: null, documentsReviewedAt: new Date() })
    .where(eq(sellersTable.id, id))
    .returning();
  if (!seller) { res.status(404).json({ error: "Seller not found" }); return; }
  await recomputeSellerVerification(seller.userId);
  res.json({ message: "Documents approved" });
});

router.post("/admin/sellers/:id/documents/reject", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const id = parseInt(String(req.params.id), 10);
  const { reason } = req.body as { reason?: string };
  const [seller] = await db
    .update(sellersTable)
    .set({ documentsStatus: "rejected", documentsRejectionReason: reason ?? "Documents did not meet requirements", documentsReviewedAt: new Date() })
    .where(eq(sellersTable.id, id))
    .returning();
  if (!seller) { res.status(404).json({ error: "Seller not found" }); return; }
  await recomputeSellerVerification(seller.userId);
  res.json({ message: "Documents rejected" });
});

router.get("/admin/featured-products", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const page = parseInt(String(req.query.page || "1"), 10);
  const limit = parseInt(String(req.query.limit || "20"), 10);
  const offset = (page - 1) * limit;
  const search = req.query.search ? String(req.query.search) : null;
  const featuredOnly = req.query.featured === "true";

  const conditions: any[] = [];
  if (search) conditions.push(ilike(productsTable.title, `%${search}%`));
  if (featuredOnly) conditions.push(eq(productsTable.isFeatured, true));

  const whereClause = conditions.length ? and(...conditions) : undefined;

  const [rows, countResult, featuredCount] = await Promise.all([
    db.select({ p: productsTable, s: sellersTable })
      .from(productsTable)
      .leftJoin(sellersTable, eq(productsTable.sellerId, sellersTable.id))
      .where(whereClause)
      .orderBy(desc(productsTable.isFeatured), desc(productsTable.createdAt))
      .limit(limit).offset(offset),
    db.select({ count: sql<number>`count(*)::int` }).from(productsTable).where(whereClause),
    db.select({ count: sql<number>`count(*)::int` }).from(productsTable).where(eq(productsTable.isFeatured, true)),
  ]);

  const products = rows.map(({ p, s }) => ({
    id: p.id,
    name: p.title,
    price: p.price,
    images: p.images,
    status: p.status,
    is_featured: p.isFeatured,
    sales_count: p.salesCount,
    seller_id: p.sellerId,
    seller_name: s?.businessName ?? null,
    created_at: p.createdAt,
  }));

  res.json({ products, total: countResult[0]?.count ?? 0, featured_count: featuredCount[0]?.count ?? 0, page, limit });
});

router.patch("/admin/products/:id/featured", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const { is_featured } = req.body;
  if (typeof is_featured !== "boolean") { res.status(400).json({ error: "is_featured (boolean) required" }); return; }
  const [product] = await db.update(productsTable).set({ isFeatured: is_featured }).where(eq(productsTable.id, id)).returning();
  if (!product) { res.status(404).json({ error: "Product not found" }); return; }
  res.json({ id: product.id, is_featured: product.isFeatured });
});

/* ── Admin: Affiliates ─────────────────────────────────────────────────────── */
router.get("/admin/affiliates", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const page = parseInt(String(req.query.page || "1"), 10);
  const limit = parseInt(String(req.query.limit || "20"), 10);
  const offset = (page - 1) * limit;

  const conditions = [];
  if (req.query.status) conditions.push(eq(affiliatesTable.status, String(req.query.status)));
  const whereClause = conditions.length ? and(...conditions) : undefined;

  const [affiliates, countResult] = await Promise.all([
    db.select({
      affiliate: affiliatesTable,
      userName: usersTable.name,
      userEmail: usersTable.email,
      totalLinks: sql<number>`count(distinct ${affiliateLinksTable.id})::int`,
      totalConversions: sql<number>`coalesce(sum(${affiliateEarningsTable.amount} * 0 + (case when ${affiliateEarningsTable.id} is not null then 1 else 0 end)), 0)::int`,
    })
    .from(affiliatesTable)
    .leftJoin(usersTable, eq(affiliatesTable.userId, usersTable.id))
    .leftJoin(affiliateLinksTable, eq(affiliateLinksTable.affiliateId, affiliatesTable.id))
    .leftJoin(affiliateEarningsTable, eq(affiliateEarningsTable.affiliateId, affiliatesTable.id))
    .where(whereClause)
    .groupBy(affiliatesTable.id, usersTable.name, usersTable.email)
    .orderBy(desc(affiliatesTable.totalEarned))
    .limit(limit).offset(offset),
    db.select({ count: sql<number>`count(*)::int` }).from(affiliatesTable).where(whereClause),
  ]);

  res.json({
    affiliates: affiliates.map(({ affiliate, userName, userEmail, totalLinks, totalConversions }) => ({
      id: affiliate.id,
      user_id: affiliate.userId,
      user_name: userName ?? "Unknown",
      user_email: userEmail ?? "",
      referral_code: affiliate.referralCode,
      commission_rate: affiliate.commissionRate,
      status: affiliate.status,
      total_earned: affiliate.totalEarned,
      pending_balance: affiliate.pendingBalance,
      available_balance: affiliate.availableBalance,
      total_links: totalLinks ?? 0,
      total_conversions: totalConversions ?? 0,
      created_at: affiliate.createdAt,
    })),
    total: countResult[0]?.count ?? 0,
  });
});

router.put("/admin/affiliates/:id/status", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const id = parseInt(String(req.params.id), 10);
  const { status } = req.body;
  if (!["active", "suspended", "pending"].includes(status)) {
    res.status(400).json({ error: "status must be active, suspended, or pending" }); return;
  }
  const [affiliate] = await db.update(affiliatesTable).set({ status }).where(eq(affiliatesTable.id, id)).returning();
  if (!affiliate) { res.status(404).json({ error: "Affiliate not found" }); return; }
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, affiliate.userId));
  res.json({
    id: affiliate.id, user_id: affiliate.userId,
    user_name: user?.name ?? "Unknown", user_email: user?.email ?? "",
    referral_code: affiliate.referralCode, commission_rate: affiliate.commissionRate,
    status: affiliate.status, total_earned: affiliate.totalEarned,
    pending_balance: affiliate.pendingBalance, available_balance: affiliate.availableBalance,
    total_links: 0, total_conversions: 0, created_at: affiliate.createdAt,
  });
});

router.put("/admin/affiliates/:id/commission", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const id = parseInt(String(req.params.id), 10);
  const { commission_rate } = req.body;
  if (typeof commission_rate !== "number" || commission_rate < 0 || commission_rate > 100) {
    res.status(400).json({ error: "commission_rate must be 0–100" }); return;
  }
  const [affiliate] = await db.update(affiliatesTable).set({ commissionRate: commission_rate }).where(eq(affiliatesTable.id, id)).returning();
  if (!affiliate) { res.status(404).json({ error: "Affiliate not found" }); return; }
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, affiliate.userId));
  res.json({
    id: affiliate.id, user_id: affiliate.userId,
    user_name: user?.name ?? "Unknown", user_email: user?.email ?? "",
    referral_code: affiliate.referralCode, commission_rate: affiliate.commissionRate,
    status: affiliate.status, total_earned: affiliate.totalEarned,
    pending_balance: affiliate.pendingBalance, available_balance: affiliate.availableBalance,
    total_links: 0, total_conversions: 0, created_at: affiliate.createdAt,
  });
});

router.get("/admin/stats", requireAuth, requireRole("admin"), async (_req, res): Promise<void> => {
  const [userCount] = await db.select({ count: sql<number>`count(*)::int` }).from(usersTable);
  const [sellerCount] = await db.select({ count: sql<number>`count(*)::int` }).from(sellersTable);
  const [pendingSellers] = await db.select({ count: sql<number>`count(*)::int` }).from(sellersTable).where(eq(sellersTable.status, "pending"));
  const [productCount] = await db.select({ count: sql<number>`count(*)::int` }).from(productsTable);
  const [orderStats] = await db.select({
    count: sql<number>`count(*)::int`,
    revenue: sql<number>`coalesce(sum(total), 0)::float`,
  }).from(ordersTable);
  const [activeCampaigns] = await db.select({ count: sql<number>`count(*)::int` }).from(adCampaignsTable).where(eq(adCampaignsTable.status, "active"));
  const [openTickets] = await db.select({ count: sql<number>`count(*)::int` }).from(supportTicketsTable).where(eq(supportTicketsTable.status, "open"));

  const roleBreakdown = await db
    .select({ role: usersTable.role, count: sql<number>`count(*)::int` })
    .from(usersTable)
    .groupBy(usersTable.role);

  res.json({
    total_users: userCount.count,
    total_sellers: sellerCount.count,
    total_products: productCount.count,
    total_orders: orderStats.count,
    total_revenue: orderStats.revenue,
    pending_sellers: pendingSellers.count,
    active_campaigns: activeCampaigns.count,
    open_tickets: openTickets.count,
    users_by_role: roleBreakdown.map((r) => ({ role: r.role, count: r.count })),
  });
});

export default router;
