import { Router } from "express";
import { db, affiliatesTable, affiliateLinksTable, affiliateEarningsTable, affiliateBannersTable, sellersTable, productsTable, categoriesTable } from "@workspace/db";
import { eq, sql, and, or } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../middlewares/auth";
import crypto from "crypto";

const router = Router();

const BANNER_SIZES: Record<string, { w: number; h: number }> = {
  "300x250": { w: 300, h: 250 },
  "728x90": { w: 728, h: 90 },
  "160x600": { w: 160, h: 600 },
  "320x50": { w: 320, h: 50 },
};

async function mapAffiliate(a: typeof affiliatesTable.$inferSelect) {
  const [agg] = await db
    .select({
      totalClicks: sql<number>`coalesce(sum(${affiliateLinksTable.clicks}), 0)::int`,
      totalImpressions: sql<number>`coalesce(sum(${affiliateLinksTable.impressions}), 0)::int`,
      totalConversions: sql<number>`coalesce(sum(${affiliateLinksTable.conversions}), 0)::int`,
    })
    .from(affiliateLinksTable)
    .where(eq(affiliateLinksTable.affiliateId, a.id));

  return {
    id: a.id,
    user_id: a.userId,
    referral_code: a.referralCode,
    commission_rate: a.commissionRate,
    total_earnings: a.totalEarned,
    pending_earnings: a.pendingBalance,
    paid_earnings: a.availableBalance,
    total_clicks: agg?.totalClicks ?? 0,
    total_impressions: agg?.totalImpressions ?? 0,
    total_conversions: agg?.totalConversions ?? 0,
    status: a.status,
  };
}

async function getOrCreateAffiliate(userId: number) {
  let [affiliate] = await db.select().from(affiliatesTable).where(eq(affiliatesTable.userId, userId));
  if (!affiliate) {
    const code = crypto.randomBytes(4).toString("hex").toUpperCase();
    [affiliate] = await db.insert(affiliatesTable).values({ userId, referralCode: code }).returning();
  }
  return affiliate;
}

router.get("/affiliates/me", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const affiliate = await getOrCreateAffiliate(req.user!.id);
  res.json(await mapAffiliate(affiliate));
});

router.get("/affiliates/links", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const [affiliate] = await db.select().from(affiliatesTable).where(eq(affiliatesTable.userId, req.user!.id));
  if (!affiliate) { res.json([]); return; }

  const links = await db
    .select({
      link: affiliateLinksTable,
      sellerName: sellersTable.businessName,
    })
    .from(affiliateLinksTable)
    .leftJoin(sellersTable, eq(affiliateLinksTable.sellerId, sellersTable.id))
    .where(eq(affiliateLinksTable.affiliateId, affiliate.id));

  res.json(links.map(({ link, sellerName }) => ({
    id: link.id,
    affiliate_id: link.affiliateId,
    product_id: link.productId,
    seller_id: link.sellerId ?? null,
    seller_name: sellerName ?? null,
    commission_rate: link.commissionRate ?? null,
    code: link.code,
    url: `/products/${link.productId}?ref=${link.code}`,
    impressions: link.impressions,
    clicks: link.clicks,
    conversions: link.conversions,
    earned: link.earned,
    created_at: link.createdAt,
  })));
});

router.post("/affiliates/links", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const { product_id } = req.body;
  if (!product_id) { res.status(400).json({ error: "product_id required" }); return; }

  const affiliate = await getOrCreateAffiliate(req.user!.id);

  /* Resolve the product's seller and snapshot their commission rate */
  const [product] = await db.select({ sellerId: productsTable.sellerId }).from(productsTable).where(eq(productsTable.id, product_id));
  let sellerId: number | null = null;
  let commissionRate: number | null = null;
  let sellerName: string | null = null;

  if (product?.sellerId) {
    const [seller] = await db.select().from(sellersTable).where(eq(sellersTable.id, product.sellerId));
    if (seller) {
      sellerId = seller.id;
      commissionRate = seller.affiliateCommissionRate;
      sellerName = seller.businessName;
    }
  }

  const linkCode = crypto.randomBytes(6).toString("hex");
  const [link] = await db
    .insert(affiliateLinksTable)
    .values({
      affiliateId: affiliate.id,
      productId: product_id,
      sellerId: sellerId ?? undefined,
      commissionRate: commissionRate ?? undefined,
      code: linkCode,
    })
    .returning();

  res.status(201).json({
    id: link.id,
    affiliate_id: link.affiliateId,
    product_id: link.productId,
    seller_id: sellerId,
    seller_name: sellerName,
    commission_rate: commissionRate,
    code: link.code,
    url: `/products/${link.productId}?ref=${link.code}`,
    impressions: link.impressions,
    clicks: link.clicks,
    conversions: link.conversions,
    earned: link.earned,
    created_at: link.createdAt,
  });
});

/* ── Affiliate marketplace: products with active affiliate programs ── */
router.get("/affiliates/marketplace", async (req, res): Promise<void> => {
  const limit = Math.min(parseInt(String(req.query.limit ?? 48), 10), 100);
  const offset = Math.max(parseInt(String(req.query.offset ?? 0), 10), 0);
  const sellerId = req.query.seller_id ? parseInt(String(req.query.seller_id), 10) : null;

  // Products are eligible if:
  // 1. The product itself has affiliate_enabled = true, OR
  // 2. The seller has affiliate_enabled = true (applies to all their products)
  const rows = await db
    .select({
      product: productsTable,
      seller: {
        id: sellersTable.id,
        businessName: sellersTable.businessName,
        logoUrl: sellersTable.logoUrl,
        affiliateEnabled: sellersTable.affiliateEnabled,
        affiliateCommissionRate: sellersTable.affiliateCommissionRate,
      },
      category: { id: categoriesTable.id, name: categoriesTable.name },
    })
    .from(productsTable)
    .innerJoin(sellersTable, eq(productsTable.sellerId, sellersTable.id))
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(and(
      eq(productsTable.status, "active"),
      sellerId ? eq(productsTable.sellerId, sellerId) : undefined,
      or(
        eq(productsTable.affiliateEnabled, true),
        eq(sellersTable.affiliateEnabled, true),
      ),
    ))
    .limit(limit)
    .offset(offset);

  res.json(rows.map(({ product, seller, category }) => {
    // Product-level rate takes precedence over seller rate
    const commissionRate = product.affiliateCommissionRate ?? seller.affiliateCommissionRate;
    return {
      id: product.id,
      title: product.title,
      price: product.price,
      original_price: product.originalPrice,
      currency: product.currency,
      thumbnail_url: product.thumbnailUrl,
      images: product.images,
      rating: product.rating,
      review_count: product.reviewCount,
      sales_count: product.salesCount,
      commission_rate: commissionRate,
      affiliate_enabled: product.affiliateEnabled || seller.affiliateEnabled,
      seller: {
        id: seller.id,
        name: seller.businessName,
        logo_url: seller.logoUrl,
        commission_rate: seller.affiliateCommissionRate,
      },
      category: category ? { id: category.id, name: category.name } : null,
    };
  }));
});

/* ── Affiliate marketplace: sellers with active affiliate programs ── */
router.get("/affiliates/marketplace/sellers", async (_req, res): Promise<void> => {
  const sellers = await db
    .select({
      id: sellersTable.id,
      businessName: sellersTable.businessName,
      logoUrl: sellersTable.logoUrl,
      affiliateCommissionRate: sellersTable.affiliateCommissionRate,
      totalProducts: sellersTable.totalProducts,
      rating: sellersTable.rating,
    })
    .from(sellersTable)
    .where(and(eq(sellersTable.affiliateEnabled, true), eq(sellersTable.status, "active")));

  res.json(sellers.map((s) => ({
    id: s.id,
    name: s.businessName,
    logo_url: s.logoUrl,
    commission_rate: s.affiliateCommissionRate,
    total_products: s.totalProducts,
    rating: s.rating,
  })));
});

/* ── Update per-product affiliate settings (seller only) ── */
router.put("/affiliates/product/:productId/settings", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const productId = parseInt(String(req.params.productId), 10);
  const { affiliate_enabled, commission_rate } = req.body as { affiliate_enabled?: boolean; commission_rate?: number | null };

  const [seller] = await db.select().from(sellersTable).where(eq(sellersTable.userId, req.user!.id));
  if (!seller) { res.status(403).json({ error: "Seller profile required" }); return; }

  const [product] = await db.select().from(productsTable).where(and(eq(productsTable.id, productId), eq(productsTable.sellerId, seller.id)));
  if (!product) { res.status(404).json({ error: "Product not found" }); return; }

  const updates: Record<string, unknown> = {};
  if (affiliate_enabled !== undefined) updates.affiliateEnabled = affiliate_enabled;
  if (commission_rate !== undefined) updates.affiliateCommissionRate = commission_rate;

  await db.update(productsTable).set(updates).where(eq(productsTable.id, productId));
  res.json({ ok: true, affiliate_enabled: affiliate_enabled ?? product.affiliateEnabled, commission_rate: commission_rate ?? product.affiliateCommissionRate });
});

/* ── Public: track an impression or click against a referral code ── */
router.post("/affiliates/track/:code", async (req, res): Promise<void> => {
  const code = String(req.params.code);
  const type = String(req.body?.type ?? "click");
  if (!["impression", "click"].includes(type)) {
    res.status(400).json({ error: "type must be impression or click" }); return;
  }

  const column = type === "impression" ? affiliateLinksTable.impressions : affiliateLinksTable.clicks;
  const [updated] = await db
    .update(affiliateLinksTable)
    .set(type === "impression"
      ? { impressions: sql`${affiliateLinksTable.impressions} + 1` }
      : { clicks: sql`${affiliateLinksTable.clicks} + 1` })
    .where(eq(affiliateLinksTable.code, code))
    .returning({ id: affiliateLinksTable.id });

  if (!updated) { res.status(404).json({ error: "Link not found" }); return; }
  res.json({ ok: true });
});

router.get("/affiliates/earnings", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const [affiliate] = await db.select().from(affiliatesTable).where(eq(affiliatesTable.userId, req.user!.id));
  if (!affiliate) { res.json([]); return; }

  const earnings = await db
    .select({
      earning: affiliateEarningsTable,
      sellerName: sellersTable.businessName,
    })
    .from(affiliateEarningsTable)
    .leftJoin(sellersTable, eq(affiliateEarningsTable.sellerId, sellersTable.id))
    .where(eq(affiliateEarningsTable.affiliateId, affiliate.id));

  res.json(earnings.map(({ earning, sellerName }) => ({
    id: earning.id,
    affiliate_id: earning.affiliateId,
    order_id: earning.orderId,
    product_id: earning.productId ?? null,
    seller_id: earning.sellerId ?? null,
    seller_name: sellerName ?? null,
    commission_rate: earning.commissionRate ?? null,
    amount: earning.amount,
    status: earning.status,
    settled_at: earning.settledAt,
    created_at: earning.createdAt,
  })));
});

/* Per-vendor earnings breakdown */
router.get("/affiliates/earnings/by-vendor", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const [affiliate] = await db.select().from(affiliatesTable).where(eq(affiliatesTable.userId, req.user!.id));
  if (!affiliate) { res.json([]); return; }

  const rows = await db.execute(sql`
    SELECT
      ae.seller_id,
      s.business_name AS seller_name,
      MAX(ae.commission_rate) AS commission_rate,
      COALESCE(SUM(ae.amount), 0)::float AS total_earned,
      COALESCE(SUM(CASE WHEN ae.status = 'pending' THEN ae.amount ELSE 0 END), 0)::float AS pending_earned,
      COALESCE(SUM(CASE WHEN ae.status IN ('available','paid') THEN ae.amount ELSE 0 END), 0)::float AS paid_earned,
      COUNT(*)::int AS conversions
    FROM affiliate_earnings ae
    LEFT JOIN sellers s ON s.id = ae.seller_id
    WHERE ae.affiliate_id = ${affiliate.id}
      AND ae.seller_id IS NOT NULL
    GROUP BY ae.seller_id, s.business_name
    ORDER BY total_earned DESC
  `);

  res.json(rows.rows.map((r: Record<string, unknown>) => ({
    seller_id: r.seller_id,
    seller_name: r.seller_name ?? "Unknown Vendor",
    commission_rate: r.commission_rate ?? null,
    total_earned: Number(r.total_earned),
    pending_earned: Number(r.pending_earned),
    paid_earned: Number(r.paid_earned),
    conversions: Number(r.conversions),
  })));
});

/* ── Banners ─────────────────────────────────────────────────────────────── */

router.get("/affiliates/banners", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const [affiliate] = await db.select().from(affiliatesTable).where(eq(affiliatesTable.userId, req.user!.id));
  if (!affiliate) { res.json([]); return; }

  const banners = await db
    .select({
      banner: affiliateBannersTable,
      link: affiliateLinksTable,
      productTitle: productsTable.title,
    })
    .from(affiliateBannersTable)
    .leftJoin(affiliateLinksTable, eq(affiliateBannersTable.linkId, affiliateLinksTable.id))
    .leftJoin(productsTable, eq(affiliateBannersTable.productId, productsTable.id))
    .where(eq(affiliateBannersTable.affiliateId, affiliate.id));

  res.json(banners.map(({ banner, link, productTitle }) => ({
    id: banner.id,
    affiliate_id: banner.affiliateId,
    link_id: banner.linkId,
    product_id: banner.productId,
    product_title: productTitle ?? null,
    size: banner.size,
    headline: banner.headline,
    cta_text: banner.ctaText,
    image_url: `/api/affiliates/banners/${banner.id}/image.svg`,
    embed_code: link
      ? `<a href="/products/${banner.productId}?ref=${link.code}" target="_blank" rel="noopener"><img src="/api/affiliates/banners/${banner.id}/image.svg" width="${BANNER_SIZES[banner.size]?.w ?? 300}" height="${BANNER_SIZES[banner.size]?.h ?? 250}" alt="${banner.headline ?? "Shop now"}" style="border:0" /></a>`
      : null,
    created_at: banner.createdAt,
  })));
});

router.post("/affiliates/banners", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const { link_id, size = "300x250", headline, cta_text } = req.body;
  if (!link_id) { res.status(400).json({ error: "link_id required" }); return; }
  if (!BANNER_SIZES[size]) { res.status(400).json({ error: `size must be one of: ${Object.keys(BANNER_SIZES).join(", ")}` }); return; }

  const affiliate = await getOrCreateAffiliate(req.user!.id);
  const [link] = await db.select().from(affiliateLinksTable).where(and(eq(affiliateLinksTable.id, link_id), eq(affiliateLinksTable.affiliateId, affiliate.id)));
  if (!link) { res.status(404).json({ error: "Link not found" }); return; }

  const [banner] = await db.insert(affiliateBannersTable).values({
    affiliateId: affiliate.id,
    linkId: link.id,
    productId: link.productId,
    size,
    headline: headline ?? null,
    ctaText: cta_text ?? "Shop Now",
  }).returning();

  res.status(201).json({
    id: banner.id,
    affiliate_id: banner.affiliateId,
    link_id: banner.linkId,
    product_id: banner.productId,
    size: banner.size,
    headline: banner.headline,
    cta_text: banner.ctaText,
    image_url: `/api/affiliates/banners/${banner.id}/image.svg`,
    embed_code: `<a href="/products/${banner.productId}?ref=${link.code}" target="_blank" rel="noopener"><img src="/api/affiliates/banners/${banner.id}/image.svg" width="${BANNER_SIZES[size].w}" height="${BANNER_SIZES[size].h}" alt="${banner.headline ?? "Shop now"}" style="border:0" /></a>`,
    created_at: banner.createdAt,
  });
});

/* Public: rendered banner image (SVG, no auth needed so it renders anywhere it's embedded) */
router.get("/affiliates/banners/:id/image.svg", async (req, res): Promise<void> => {
  const id = parseInt(String(req.params.id), 10);
  const [banner] = await db.select().from(affiliateBannersTable).where(eq(affiliateBannersTable.id, id));
  if (!banner) { res.status(404).send("Not found"); return; }

  let productTitle = "Featured Product";
  let price: number | null = null;
  if (banner.productId) {
    const [product] = await db.select({ title: productsTable.title, price: productsTable.price }).from(productsTable).where(eq(productsTable.id, banner.productId));
    if (product) { productTitle = product.title; price = product.price; }
  }

  await db.update(affiliateLinksTable)
    .set({ impressions: sql`${affiliateLinksTable.impressions} + 1` })
    .where(eq(affiliateLinksTable.id, banner.linkId));

  const { w, h } = BANNER_SIZES[banner.size] ?? { w: 300, h: 250 };
  const headline = (banner.headline ?? productTitle).slice(0, 40);
  const priceText = price != null ? `$${price.toFixed(2)}` : "";
  const fontSize = h <= 90 ? 14 : 18;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#f97316"/>
        <stop offset="100%" stop-color="#fb923c"/>
      </linearGradient>
    </defs>
    <rect width="${w}" height="${h}" fill="url(#bg)" rx="8"/>
    <text x="16" y="${h / 2 - (priceText ? 10 : 0)}" font-family="Arial, sans-serif" font-size="${fontSize}" font-weight="bold" fill="#ffffff">${headline}</text>
    ${priceText ? `<text x="16" y="${h / 2 + 16}" font-family="Arial, sans-serif" font-size="${fontSize + 2}" font-weight="bold" fill="#ffffff">${priceText}</text>` : ""}
    <rect x="16" y="${h - 34}" width="${Math.min(120, w - 32)}" height="24" rx="4" fill="#ffffff"/>
    <text x="${16 + Math.min(60, (w - 32) / 2)}" y="${h - 17}" font-family="Arial, sans-serif" font-size="12" font-weight="bold" fill="#f97316" text-anchor="middle">${banner.ctaText}</text>
  </svg>`;

  res.setHeader("Content-Type", "image/svg+xml");
  res.send(svg);
});

export default router;
