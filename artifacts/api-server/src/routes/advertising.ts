import { Router } from "express";
import {
  db, adPackagesTable, adCampaignsTable, adSubscriptionsTable, adEventsTable, usersTable,
} from "@workspace/db";
import { eq, and, desc, sql, lt, gte } from "drizzle-orm";
import { requireAuth, requireRole, type AuthRequest } from "../middlewares/auth";

const router = Router();
const admin = [requireAuth, requireRole("admin")] as const;
const auth = [requireAuth] as const;

/* ══════════════════════════════════════════════════════════
   PUBLIC
══════════════════════════════════════════════════════════ */

/* List active ad packages */
router.get("/ad-packages", async (_req, res): Promise<void> => {
  const packages = await db
    .select()
    .from(adPackagesTable)
    .where(eq(adPackagesTable.isActive, true))
    .orderBy(adPackagesTable.sortOrder);
  res.json({ packages: packages.map(mapPkg) });
});

/* Serve ads for a placement slot (used by AdSlot component) */
router.get("/ads/slot/:placement", async (req, res): Promise<void> => {
  const { placement } = req.params as { placement: string };
  const now = new Date();
  const campaigns = await db
    .select()
    .from(adCampaignsTable)
    .where(
      and(
        eq(adCampaignsTable.status, "active"),
        eq(adCampaignsTable.placement, placement),
        sql`(${adCampaignsTable.endDate} IS NULL OR ${adCampaignsTable.endDate} > ${now})`,
        sql`(${adCampaignsTable.startDate} IS NULL OR ${adCampaignsTable.startDate} <= ${now})`,
      )
    )
    .orderBy(sql`RANDOM()`)
    .limit(3);
  res.json({ ads: campaigns.map(mapCampaign) });
});

/* Track impression / click */
router.post("/ads/:id/track", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);
  const { type, country } = req.body as { type: string; country?: string };
  if (!["impression", "click", "view"].includes(type)) {
    res.status(400).json({ error: "Invalid event type" });
    return;
  }
  await db.insert(adEventsTable).values({ campaignId: id, eventType: type, country: country ?? null });
  if (type === "impression") {
    await db.update(adCampaignsTable)
      .set({ impressions: sql`${adCampaignsTable.impressions} + 1`, updatedAt: new Date() })
      .where(eq(adCampaignsTable.id, id));
  } else if (type === "click") {
    await db.update(adCampaignsTable)
      .set({ clicks: sql`${adCampaignsTable.clicks} + 1`, updatedAt: new Date() })
      .where(eq(adCampaignsTable.id, id));
  }
  res.json({ ok: true });
});

/* ══════════════════════════════════════════════════════════
   ADVERTISER (any authenticated user)
══════════════════════════════════════════════════════════ */

/* My active subscription(s) */
router.get("/advertiser/subscriptions", ...auth, async (req: AuthRequest, res): Promise<void> => {
  const subs = await db
    .select()
    .from(adSubscriptionsTable)
    .where(
      and(
        eq(adSubscriptionsTable.userId, req.user!.id),
        eq(adSubscriptionsTable.status, "active"),
        sql`${adSubscriptionsTable.endDate} > NOW()`,
      )
    )
    .orderBy(desc(adSubscriptionsTable.createdAt));
  res.json({ subscriptions: subs.map(mapSub) });
});

/* Purchase a package */
router.post("/advertiser/purchase", ...auth, async (req: AuthRequest, res): Promise<void> => {
  const { package_id, payment_method } = req.body as { package_id: number; payment_method?: string };
  if (!package_id) { res.status(400).json({ error: "package_id required" }); return; }

  const [pkg] = await db.select().from(adPackagesTable).where(eq(adPackagesTable.id, package_id));
  if (!pkg || !pkg.isActive) { res.status(404).json({ error: "Package not found" }); return; }

  const startDate = new Date();
  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + pkg.durationDays);

  const [sub] = await db.insert(adSubscriptionsTable).values({
    userId: req.user!.id,
    packageId: pkg.id,
    packageName: pkg.name,
    startDate,
    endDate,
    status: "active",
    maxAds: pkg.maxAds,
    adsUsed: 0,
    amountPaid: pkg.price,
    paymentMethod: payment_method ?? "card",
  }).returning();

  res.status(201).json(mapSub(sub));
});

/* My campaigns */
router.get("/advertiser/campaigns", ...auth, async (req: AuthRequest, res): Promise<void> => {
  const campaigns = await db
    .select()
    .from(adCampaignsTable)
    .where(eq(adCampaignsTable.userId, req.user!.id))
    .orderBy(desc(adCampaignsTable.createdAt));
  res.json({ campaigns: campaigns.map(mapCampaign) });
});

/* Create a campaign */
router.post("/advertiser/campaigns", ...auth, async (req: AuthRequest, res): Promise<void> => {
  const { subscription_id, name, type, title, description, image_url, target_url, placement } = req.body as {
    subscription_id: number; name: string; type: string; title?: string;
    description?: string; image_url?: string; target_url?: string; placement: string;
  };
  if (!subscription_id || !name || !type || !placement) {
    res.status(400).json({ error: "subscription_id, name, type, placement required" });
    return;
  }

  const [sub] = await db.select().from(adSubscriptionsTable)
    .where(and(eq(adSubscriptionsTable.id, subscription_id), eq(adSubscriptionsTable.userId, req.user!.id)));
  if (!sub || sub.status !== "active") {
    res.status(403).json({ error: "No active subscription" });
    return;
  }
  if (sub.adsUsed >= sub.maxAds) {
    res.status(403).json({ error: "Ad slot limit reached for this package" });
    return;
  }

  const [pkg] = await db.select().from(adPackagesTable).where(eq(adPackagesTable.id, sub.packageId));

  const [campaign] = await db.insert(adCampaignsTable).values({
    userId: req.user!.id,
    packageId: sub.packageId,
    subscriptionId: sub.id,
    name,
    type,
    title: title ?? null,
    description: description ?? null,
    imageUrl: image_url ?? null,
    targetUrl: target_url ?? null,
    placement,
    status: "pending",
    impressions: 0,
    clicks: 0,
    endDate: sub.endDate,
  }).returning();

  await db.update(adSubscriptionsTable).set({ adsUsed: sub.adsUsed + 1 }).where(eq(adSubscriptionsTable.id, sub.id));

  res.status(201).json(mapCampaign(campaign));
});

/* Update own campaign (only pending ones) */
router.put("/advertiser/campaigns/:id", ...auth, async (req: AuthRequest, res): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);
  const [campaign] = await db.select().from(adCampaignsTable)
    .where(and(eq(adCampaignsTable.id, id), eq(adCampaignsTable.userId, req.user!.id)));
  if (!campaign) { res.status(404).json({ error: "Campaign not found" }); return; }

  const { name, title, description, image_url, target_url } = req.body as Record<string, string>;
  const [updated] = await db.update(adCampaignsTable)
    .set({ name: name ?? campaign.name, title: title ?? campaign.title, description: description ?? campaign.description, imageUrl: image_url ?? campaign.imageUrl, targetUrl: target_url ?? campaign.targetUrl, updatedAt: new Date() })
    .where(eq(adCampaignsTable.id, id))
    .returning();
  res.json(mapCampaign(updated));
});

/* Delete own campaign */
router.delete("/advertiser/campaigns/:id", ...auth, async (req: AuthRequest, res): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);
  const [campaign] = await db.select().from(adCampaignsTable)
    .where(and(eq(adCampaignsTable.id, id), eq(adCampaignsTable.userId, req.user!.id)));
  if (!campaign) { res.status(404).json({ error: "Not found" }); return; }
  // decrement adsUsed
  if (campaign.subscriptionId) {
    await db.update(adSubscriptionsTable)
      .set({ adsUsed: sql`GREATEST(${adSubscriptionsTable.adsUsed} - 1, 0)` })
      .where(eq(adSubscriptionsTable.id, campaign.subscriptionId));
  }
  await db.delete(adCampaignsTable).where(eq(adCampaignsTable.id, id));
  res.json({ message: "Deleted" });
});

/* Campaign stats */
router.get("/advertiser/campaigns/:id/stats", ...auth, async (req: AuthRequest, res): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);
  const [campaign] = await db.select().from(adCampaignsTable)
    .where(and(eq(adCampaignsTable.id, id), eq(adCampaignsTable.userId, req.user!.id)));
  if (!campaign) { res.status(404).json({ error: "Not found" }); return; }

  const [countryRows, dailyRows] = await Promise.all([
    db.execute(sql`
      SELECT country, COUNT(*) as count FROM ad_events
      WHERE campaign_id = ${id} AND event_type = 'impression' AND country IS NOT NULL
      GROUP BY country ORDER BY count DESC LIMIT 10
    `),
    db.execute(sql`
      SELECT DATE(created_at) as date, event_type, COUNT(*) as count FROM ad_events
      WHERE campaign_id = ${id} AND created_at >= NOW() - INTERVAL '30 days'
      GROUP BY DATE(created_at), event_type ORDER BY date
    `),
  ]);

  res.json({
    campaign: mapCampaign(campaign),
    countries: (countryRows as any).rows,
    daily: (dailyRows as any).rows,
  });
});

/* ══════════════════════════════════════════════════════════
   ADMIN
══════════════════════════════════════════════════════════ */

/* All packages (including inactive) */
router.get("/admin/ad-packages", ...admin, async (_req, res): Promise<void> => {
  const packages = await db.select().from(adPackagesTable).orderBy(adPackagesTable.sortOrder);
  res.json({ packages: packages.map(mapPkg) });
});

/* Create package */
router.post("/admin/ad-packages", ...admin, async (req, res): Promise<void> => {
  const { name, description, price, duration_days, max_ads, ad_types, placements, impressions_limit, features, is_active, sort_order } = req.body;
  const [pkg] = await db.insert(adPackagesTable).values({
    name, description: description ?? null,
    price: Number(price),
    durationDays: Number(duration_days ?? 30),
    maxAds: Number(max_ads ?? 1),
    adTypes: ad_types ?? [],
    placements: placements ?? [],
    impressionsLimit: impressions_limit ? Number(impressions_limit) : null,
    features: features ?? [],
    isActive: is_active !== false,
    sortOrder: Number(sort_order ?? 0),
  }).returning();
  res.status(201).json(mapPkg(pkg));
});

/* Update package */
router.put("/admin/ad-packages/:id", ...admin, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);
  const updates: Record<string, unknown> = {};
  const b = req.body as Record<string, unknown>;
  if (b.name !== undefined) updates.name = b.name;
  if (b.description !== undefined) updates.description = b.description;
  if (b.price !== undefined) updates.price = Number(b.price);
  if (b.duration_days !== undefined) updates.durationDays = Number(b.duration_days);
  if (b.max_ads !== undefined) updates.maxAds = Number(b.max_ads);
  if (b.ad_types !== undefined) updates.adTypes = b.ad_types;
  if (b.placements !== undefined) updates.placements = b.placements;
  if (b.impressions_limit !== undefined) updates.impressionsLimit = b.impressions_limit ? Number(b.impressions_limit) : null;
  if (b.features !== undefined) updates.features = b.features;
  if (b.is_active !== undefined) updates.isActive = b.is_active;
  if (b.sort_order !== undefined) updates.sortOrder = Number(b.sort_order);
  const [pkg] = await db.update(adPackagesTable).set(updates).where(eq(adPackagesTable.id, id)).returning();
  if (!pkg) { res.status(404).json({ error: "Not found" }); return; }
  res.json(mapPkg(pkg));
});

/* Delete package */
router.delete("/admin/ad-packages/:id", ...admin, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);
  await db.delete(adPackagesTable).where(eq(adPackagesTable.id, id));
  res.json({ message: "Deleted" });
});

/* All campaigns */
router.get("/admin/advertising/campaigns", ...admin, async (_req, res): Promise<void> => {
  const campaigns = await db
    .select({
      campaign: adCampaignsTable,
      user: { id: usersTable.id, name: usersTable.name, email: usersTable.email },
    })
    .from(adCampaignsTable)
    .leftJoin(usersTable, eq(adCampaignsTable.userId, usersTable.id))
    .orderBy(desc(adCampaignsTable.createdAt));
  res.json({ campaigns: campaigns.map(({ campaign, user }) => ({ ...mapCampaign(campaign), advertiser: user })) });
});

/* Approve / reject campaign */
router.patch("/admin/advertising/campaigns/:id", ...admin, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);
  const { status } = req.body as { status: string };
  const [campaign] = await db.update(adCampaignsTable)
    .set({ status, updatedAt: new Date(), ...(status === "active" ? { startDate: new Date() } : {}) })
    .where(eq(adCampaignsTable.id, id))
    .returning();
  if (!campaign) { res.status(404).json({ error: "Not found" }); return; }
  res.json(mapCampaign(campaign));
});

/* Platform-wide ad stats */
router.get("/admin/advertising/stats", ...admin, async (_req, res): Promise<void> => {
  const [totals, statusCounts, recentRevenue, topCampaigns] = await Promise.all([
    db.execute(sql`
      SELECT
        COUNT(DISTINCT c.id) as total_campaigns,
        SUM(c.impressions) as total_impressions,
        SUM(c.clicks) as total_clicks,
        COALESCE(SUM(s.amount_paid), 0) as total_revenue
      FROM ad_campaigns c
      LEFT JOIN ad_subscriptions s ON c.subscription_id = s.id
    `),
    db.execute(sql`
      SELECT status, COUNT(*) as count FROM ad_campaigns GROUP BY status
    `),
    db.execute(sql`
      SELECT COALESCE(SUM(amount_paid), 0) as revenue FROM ad_subscriptions
      WHERE created_at >= NOW() - INTERVAL '30 days'
    `),
    db.execute(sql`
      SELECT id, name, type, placement, impressions, clicks, status
      FROM ad_campaigns ORDER BY impressions DESC LIMIT 5
    `),
  ]);
  res.json({
    totals: (totals as any).rows[0],
    status_counts: (statusCounts as any).rows,
    recent_revenue: (recentRevenue as any).rows[0]?.revenue ?? 0,
    top_campaigns: (topCampaigns as any).rows,
  });
});

/* ═══════════════════════════════════════════
   HELPERS
═══════════════════════════════════════════ */
function mapPkg(p: typeof adPackagesTable.$inferSelect) {
  return {
    id: p.id, name: p.name, description: p.description, price: p.price,
    duration_days: p.durationDays, max_ads: p.maxAds,
    ad_types: p.adTypes, placements: p.placements,
    impressions_limit: p.impressionsLimit, features: p.features,
    is_active: p.isActive, sort_order: p.sortOrder, created_at: p.createdAt,
  };
}

function mapCampaign(c: typeof adCampaignsTable.$inferSelect) {
  return {
    id: c.id, user_id: c.userId, package_id: c.packageId, subscription_id: c.subscriptionId,
    name: c.name, type: c.type, title: c.title, description: c.description,
    image_url: c.imageUrl, target_url: c.targetUrl, google_ad_code: c.googleAdCode,
    placement: c.placement, status: c.status,
    impressions: c.impressions, clicks: c.clicks,
    start_date: c.startDate, end_date: c.endDate,
    created_at: c.createdAt, updated_at: c.updatedAt,
  };
}

function mapSub(s: typeof adSubscriptionsTable.$inferSelect) {
  return {
    id: s.id, user_id: s.userId, package_id: s.packageId, package_name: s.packageName,
    start_date: s.startDate, end_date: s.endDate, status: s.status,
    max_ads: s.maxAds, ads_used: s.adsUsed,
    amount_paid: s.amountPaid, payment_method: s.paymentMethod,
    created_at: s.createdAt,
  };
}

export default router;
