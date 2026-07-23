import { Router } from "express";
import {
  db, cmsPagesTable, siteSettingsTable, membershipPlansTable, ordersTable, usersTable, affiliateEarningsTable,
} from "@workspace/db";
import { eq, desc, sql, asc } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth";

const router = Router();
const admin = [requireAuth, requireRole("admin")] as const;

/* ═══════════════════════════════════════════════════════
   CMS PAGES
═══════════════════════════════════════════════════════ */

router.get("/admin/cms-pages", ...admin, async (_req, res): Promise<void> => {
  const pages = await db.select().from(cmsPagesTable).orderBy(asc(cmsPagesTable.sortOrder), asc(cmsPagesTable.title));
  res.json(
    pages.map((p) => ({
      id: p.id, slug: p.slug, title: p.title, content: p.content,
      meta_title: p.metaTitle, meta_url: p.metaUrl, meta_description: p.metaDescription,
      location: p.location, is_published: p.isPublished, sort_order: p.sortOrder,
      created_at: p.createdAt, updated_at: p.updatedAt,
    }))
  );
});

router.post("/admin/cms-pages", ...admin, async (req, res): Promise<void> => {
  const { slug, title, content, meta_title, meta_url, meta_description, location, is_published, sort_order } = req.body;
  if (!slug || !title) { res.status(400).json({ error: "slug and title are required" }); return; }
  const [page] = await db.insert(cmsPagesTable).values({
    slug, title, content, metaTitle: meta_title, metaUrl: meta_url,
    metaDescription: meta_description, location: location ?? "none",
    isPublished: is_published ?? false, sortOrder: sort_order ?? 0,
  }).returning();
  res.status(201).json({ id: page.id, slug: page.slug, title: page.title, location: page.location, is_published: page.isPublished });
});

router.put("/admin/cms-pages/:id", ...admin, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);
  const { slug, title, content, meta_title, meta_url, meta_description, location, is_published, sort_order } = req.body;
  const updates: Record<string, unknown> = { updatedAt: new Date() };
  if (slug !== undefined) updates.slug = slug;
  if (title !== undefined) updates.title = title;
  if (content !== undefined) updates.content = content;
  if (meta_title !== undefined) updates.metaTitle = meta_title;
  if (meta_url !== undefined) updates.metaUrl = meta_url;
  if (meta_description !== undefined) updates.metaDescription = meta_description;
  if (location !== undefined) updates.location = location;
  if (is_published !== undefined) updates.isPublished = is_published;
  if (sort_order !== undefined) updates.sortOrder = sort_order;

  const [page] = await db.update(cmsPagesTable).set(updates).where(eq(cmsPagesTable.id, id)).returning();
  if (!page) { res.status(404).json({ error: "Page not found" }); return; }
  res.json({
    id: page.id, slug: page.slug, title: page.title, content: page.content,
    meta_title: page.metaTitle, meta_url: page.metaUrl, meta_description: page.metaDescription,
    location: page.location, is_published: page.isPublished, sort_order: page.sortOrder,
    created_at: page.createdAt, updated_at: page.updatedAt,
  });
});

router.delete("/admin/cms-pages/:id", ...admin, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);
  await db.delete(cmsPagesTable).where(eq(cmsPagesTable.id, id));
  res.json({ message: "Page deleted" });
});

/* Public endpoint — fetch a published CMS page by slug */
router.get("/pages/:slug", async (req, res): Promise<void> => {
  const { slug } = req.params;
  const [page] = await db
    .select()
    .from(cmsPagesTable)
    .where(eq(cmsPagesTable.slug, slug as string))
    .limit(1);
  if (!page || !page.isPublished) { res.status(404).json({ error: "Page not found" }); return; }
  res.json({
    id: page.id, slug: page.slug, title: page.title, content: page.content,
    meta_title: page.metaTitle, meta_description: page.metaDescription,
    updated_at: page.updatedAt,
  });
});

/* ═══════════════════════════════════════════════════════
   SITE SETTINGS
═══════════════════════════════════════════════════════ */

function mapSettings(row: typeof siteSettingsTable.$inferSelect) {
  return {
    id: row.id,
    site_name: row.siteName,
    tagline: row.tagline,
    logo_type: row.logoType,
    logo_text: row.logoText,
    logo_image_url: row.logoImageUrl,
    footer_logo_image_url: row.footerLogoImageUrl,
    favicon_url: row.faviconUrl,
    support_email: row.supportEmail,
    google_analytics_id: row.googleAnalyticsId,
    google_tag_manager_id: row.googleTagManagerId,
    social_facebook: row.socialFacebook,
    social_instagram: row.socialInstagram,
    social_twitter: row.socialTwitter,
    social_youtube: row.socialYoutube,
    social_tiktok: row.socialTiktok,
    social_linkedin: row.socialLinkedin,
    social_whatsapp: row.socialWhatsapp,
    theme: row.theme,
    tax_enabled: row.taxEnabled,
    stripe_enabled: row.stripeEnabled,
    paypal_enabled: row.paypalEnabled,
    paypal_client_id: row.paypalClientId,
    paypal_client_secret: row.paypalClientSecret ? "••••••••••••" : null,
    paypal_mode: row.paypalMode,
    bank_transfer_enabled: row.bankTransferEnabled,
    bank_transfer_instructions: row.bankTransferInstructions,
    cod_enabled: row.codEnabled,
    geo_ip_detection_enabled: row.geoIpDetectionEnabled,
    twilio_account_sid: row.twilioAccountSid,
    twilio_auth_token: row.twilioAuthToken ? "••••••••••••" : null,
    twilio_sms_from: row.twilioSmsFrom,
    twilio_whatsapp_from: row.twilioWhatsappFrom,
    twilio_sms_enabled: row.twilioSmsEnabled,
    twilio_whatsapp_enabled: row.twilioWhatsappEnabled,
    b2b_module_enabled: row.b2bModuleEnabled,
    b2b_min_moq: row.b2bMinMoq,
    b2b_commission_rate: row.b2bCommissionRate,
  };
}

/* Public: current theme only */
router.get("/settings/theme", async (_req, res): Promise<void> => {
  const rows = await db.select({ theme: siteSettingsTable.theme }).from(siteSettingsTable).where(eq(siteSettingsTable.id, "default"));
  res.json({ theme: rows[0]?.theme ?? "flame" });
});

/* Public: which payment methods are enabled */
router.get("/settings/payment-methods", async (_req, res): Promise<void> => {
  const rows = await db.select({
    stripeEnabled: siteSettingsTable.stripeEnabled,
    paypalEnabled: siteSettingsTable.paypalEnabled,
    bankTransferEnabled: siteSettingsTable.bankTransferEnabled,
    codEnabled: siteSettingsTable.codEnabled,
  }).from(siteSettingsTable).where(eq(siteSettingsTable.id, "default"));
  const r = rows[0];
  res.json({
    stripe: r?.stripeEnabled ?? true,
    paypal: r?.paypalEnabled ?? false,
    bank_transfer: r?.bankTransferEnabled ?? false,
    cod: r?.codEnabled ?? false,
  });
});

/* Public: branding (logo + site name) */
router.get("/settings/branding", async (_req, res): Promise<void> => {
  const rows = await db.select({
    siteName: siteSettingsTable.siteName,
    logoType: siteSettingsTable.logoType,
    logoText: siteSettingsTable.logoText,
    logoImageUrl: siteSettingsTable.logoImageUrl,
    footerLogoImageUrl: siteSettingsTable.footerLogoImageUrl,
    faviconUrl: siteSettingsTable.faviconUrl,
  }).from(siteSettingsTable).where(eq(siteSettingsTable.id, "default"));
  const r = rows[0];
  res.json({
    site_name: r?.siteName ?? "NekSell",
    logo_type: r?.logoType ?? "text",
    logo_text: r?.logoText ?? "NekSell",
    logo_image_url: r?.logoImageUrl ?? null,
    footer_logo_image_url: r?.footerLogoImageUrl ?? null,
    favicon_url: r?.faviconUrl ?? null,
  });
});

router.get("/admin/settings", ...admin, async (_req, res): Promise<void> => {
  const rows = await db.select().from(siteSettingsTable).where(eq(siteSettingsTable.id, "default"));
  if (rows.length === 0) {
    const [created] = await db.insert(siteSettingsTable).values({
      id: "default", siteName: "NekSell", tagline: "Multi-vendor marketplace",
      logoType: "text", logoText: "NekSell",
    }).returning();
    res.json(mapSettings(created));
    return;
  }
  res.json(mapSettings(rows[0]!));
});

router.put("/admin/settings", ...admin, async (req, res): Promise<void> => {
  const {
    site_name, tagline, logo_type, logo_text, logo_image_url, footer_logo_image_url, favicon_url,
    support_email, google_analytics_id, google_tag_manager_id,
    social_facebook, social_instagram, social_twitter, social_youtube,
    social_tiktok, social_linkedin, social_whatsapp,
    default_currency, default_language,
    seo_meta_title, seo_meta_description, seo_keywords,
    commission_rate, theme,
    stripe_enabled, paypal_enabled, paypal_client_id, paypal_client_secret,
    paypal_mode, bank_transfer_enabled, bank_transfer_instructions, cod_enabled,
    geo_ip_detection_enabled, b2b_module_enabled, b2b_min_moq, b2b_commission_rate,
    twilio_account_sid, twilio_auth_token, twilio_sms_from, twilio_whatsapp_from,
    twilio_sms_enabled, twilio_whatsapp_enabled,
  } = req.body;

  if (b2b_min_moq !== undefined && (!Number.isInteger(b2b_min_moq) || b2b_min_moq < 1)) {
    res.status(400).json({ error: "b2b_min_moq must be a whole number >= 1" }); return;
  }
  if (b2b_commission_rate !== undefined && (typeof b2b_commission_rate !== "number" || b2b_commission_rate < 0 || b2b_commission_rate > 100)) {
    res.status(400).json({ error: "b2b_commission_rate must be a number between 0 and 100" }); return;
  }

  const updates: Record<string, unknown> = { updatedAt: new Date() };
  if (site_name !== undefined) updates.siteName = site_name;
  if (tagline !== undefined) updates.tagline = tagline;
  if (logo_type !== undefined) updates.logoType = logo_type;
  if (logo_text !== undefined) updates.logoText = logo_text;
  if (logo_image_url !== undefined) updates.logoImageUrl = logo_image_url;
  if (footer_logo_image_url !== undefined) updates.footerLogoImageUrl = footer_logo_image_url;
  if (favicon_url !== undefined) updates.faviconUrl = favicon_url;
  if (support_email !== undefined) updates.supportEmail = support_email;
  if (google_analytics_id !== undefined) updates.googleAnalyticsId = google_analytics_id;
  if (google_tag_manager_id !== undefined) updates.googleTagManagerId = google_tag_manager_id;
  if (social_facebook !== undefined) updates.socialFacebook = social_facebook;
  if (social_instagram !== undefined) updates.socialInstagram = social_instagram;
  if (social_twitter !== undefined) updates.socialTwitter = social_twitter;
  if (social_youtube !== undefined) updates.socialYoutube = social_youtube;
  if (social_tiktok !== undefined) updates.socialTiktok = social_tiktok;
  if (social_linkedin !== undefined) updates.socialLinkedin = social_linkedin;
  if (social_whatsapp !== undefined) updates.socialWhatsapp = social_whatsapp;
  if (theme !== undefined) updates.theme = theme;
  if (req.body.tax_enabled !== undefined) updates.taxEnabled = req.body.tax_enabled;
  /* Payment settings */
  if (stripe_enabled !== undefined) updates.stripeEnabled = stripe_enabled;
  if (paypal_enabled !== undefined) updates.paypalEnabled = paypal_enabled;
  if (paypal_client_id !== undefined) updates.paypalClientId = paypal_client_id;
  /* Only update secret if it's not the masked placeholder */
  if (paypal_client_secret !== undefined && paypal_client_secret !== "••••••••••••") {
    updates.paypalClientSecret = paypal_client_secret;
  }
  if (paypal_mode !== undefined) updates.paypalMode = paypal_mode;
  if (bank_transfer_enabled !== undefined) updates.bankTransferEnabled = bank_transfer_enabled;
  if (bank_transfer_instructions !== undefined) updates.bankTransferInstructions = bank_transfer_instructions;
  if (cod_enabled !== undefined) updates.codEnabled = cod_enabled;
  if (geo_ip_detection_enabled !== undefined) updates.geoIpDetectionEnabled = geo_ip_detection_enabled;
  /* Twilio SMS / WhatsApp settings */
  if (twilio_account_sid !== undefined) updates.twilioAccountSid = twilio_account_sid || null;
  /* Only update the auth token if it's not the masked placeholder */
  if (twilio_auth_token !== undefined && twilio_auth_token !== "••••••••••••") {
    updates.twilioAuthToken = twilio_auth_token || null;
  }
  if (twilio_sms_from !== undefined) updates.twilioSmsFrom = twilio_sms_from || null;
  if (twilio_whatsapp_from !== undefined) updates.twilioWhatsappFrom = twilio_whatsapp_from || null;
  if (twilio_sms_enabled !== undefined) updates.twilioSmsEnabled = twilio_sms_enabled;
  if (twilio_whatsapp_enabled !== undefined) updates.twilioWhatsappEnabled = twilio_whatsapp_enabled;
  if (b2b_module_enabled !== undefined) updates.b2bModuleEnabled = b2b_module_enabled;
  if (b2b_min_moq !== undefined) updates.b2bMinMoq = b2b_min_moq;
  if (b2b_commission_rate !== undefined) updates.b2bCommissionRate = b2b_commission_rate;

  const rows = await db.select().from(siteSettingsTable).where(eq(siteSettingsTable.id, "default"));
  let result;
  if (rows.length === 0) {
    const inserted = await db.insert(siteSettingsTable).values({ id: "default", siteName: site_name ?? "NekSell", ...updates }).returning();
    result = inserted[0];
  } else {
    const updated = await db.update(siteSettingsTable).set(updates).where(eq(siteSettingsTable.id, "default")).returning();
    result = updated[0];
  }
  res.json(result ? mapSettings(result) : {});
});

/* ═══════════════════════════════════════════════════════
   MEMBERSHIP PLANS
═══════════════════════════════════════════════════════ */

router.get("/admin/plans", ...admin, async (_req, res): Promise<void> => {
  const plans = await db.select().from(membershipPlansTable).orderBy(asc(membershipPlansTable.sortOrder));
  res.json(
    plans.map((p) => ({
      id: p.id, name: p.name, slug: p.slug, description: p.description,
      price: p.price, currency: p.currency, interval: p.interval,
      features: p.features, is_active: p.isActive, trial_days: p.trialDays,
      max_products: p.maxProducts, commission_rate: p.commissionRate,
      badge: p.badge, sort_order: p.sortOrder,
    }))
  );
});

router.post("/admin/plans", ...admin, async (req, res): Promise<void> => {
  const { name, slug, description, price, currency, interval, features, is_active, trial_days, max_products, commission_rate, badge, sort_order } = req.body;
  if (!name || !slug || price === undefined) { res.status(400).json({ error: "name, slug, price required" }); return; }
  const [plan] = await db.insert(membershipPlansTable).values({
    name, slug, description, price: Number(price), currency: currency ?? "USD",
    interval: interval ?? "monthly", features, isActive: is_active ?? true,
    trialDays: trial_days ?? 0, maxProducts: max_products, commissionRate: commission_rate,
    badge, sortOrder: sort_order ?? 0,
  }).returning();
  res.status(201).json({ id: plan.id, name: plan.name, price: plan.price });
});

router.put("/admin/plans/:id", ...admin, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);
  const { name, slug, description, price, currency, interval, features, is_active, trial_days, max_products, commission_rate, badge, sort_order } = req.body;
  const updates: Record<string, unknown> = { updatedAt: new Date() };
  if (name !== undefined) updates.name = name;
  if (slug !== undefined) updates.slug = slug;
  if (description !== undefined) updates.description = description;
  if (price !== undefined) updates.price = Number(price);
  if (currency !== undefined) updates.currency = currency;
  if (interval !== undefined) updates.interval = interval;
  if (features !== undefined) updates.features = features;
  if (is_active !== undefined) updates.isActive = is_active;
  if (trial_days !== undefined) updates.trialDays = trial_days;
  if (max_products !== undefined) updates.maxProducts = max_products;
  if (commission_rate !== undefined) updates.commissionRate = commission_rate;
  if (badge !== undefined) updates.badge = badge;
  if (sort_order !== undefined) updates.sortOrder = sort_order;

  const [plan] = await db.update(membershipPlansTable).set(updates).where(eq(membershipPlansTable.id, id)).returning();
  if (!plan) { res.status(404).json({ error: "Plan not found" }); return; }
  res.json({ id: plan.id, name: plan.name, price: plan.price, is_active: plan.isActive });
});

router.delete("/admin/plans/:id", ...admin, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);
  await db.delete(membershipPlansTable).where(eq(membershipPlansTable.id, id));
  res.json({ message: "Plan deleted" });
});

/* ═══════════════════════════════════════════════════════
   FINANCE
═══════════════════════════════════════════════════════ */

router.get("/admin/finance/stats", ...admin, async (_req, res): Promise<void> => {
  const [revenue] = await db.select({
    total: sql<number>`coalesce(sum(total), 0)::float`,
    count: sql<number>`count(*)::int`,
    this_month: sql<number>`coalesce(sum(case when created_at >= date_trunc('month', now()) then total else 0 end), 0)::float`,
    last_month: sql<number>`coalesce(sum(case when created_at >= date_trunc('month', now()) - interval '1 month' and created_at < date_trunc('month', now()) then total else 0 end), 0)::float`,
  }).from(ordersTable);

  const [commissions] = await db.select({
    total: sql<number>`coalesce(sum(amount), 0)::float`,
    pending: sql<number>`coalesce(sum(case when status='pending' then amount else 0 end), 0)::float`,
    paid: sql<number>`coalesce(sum(case when status='paid' then amount else 0 end), 0)::float`,
  }).from(affiliateEarningsTable);

  const defaultRate = 10;
  const platformCommission = (revenue.total ?? 0) * (defaultRate / 100);
  const monthlyCommission = (revenue.this_month ?? 0) * (defaultRate / 100);

  const byPayment = await db
    .select({ method: ordersTable.paymentMethod, count: sql<number>`count(*)::int`, amount: sql<number>`coalesce(sum(total),0)::float` })
    .from(ordersTable)
    .groupBy(ordersTable.paymentMethod);

  res.json({
    total_revenue: revenue.total,
    order_count: revenue.count,
    this_month_revenue: revenue.this_month,
    last_month_revenue: revenue.last_month,
    platform_commission: platformCommission,
    this_month_commission: monthlyCommission,
    affiliate_total: commissions.total,
    affiliate_pending: commissions.pending,
    affiliate_paid: commissions.paid,
    by_payment_method: byPayment.map((b) => ({ method: b.method ?? "unknown", count: b.count, amount: b.amount })),
  });
});

router.get("/admin/finance/transactions", ...admin, async (req, res): Promise<void> => {
  const page = parseInt(String(req.query.page || "1"), 10);
  const limit = parseInt(String(req.query.limit || "20"), 10);
  const offset = (page - 1) * limit;

  const [rows, countRes] = await Promise.all([
    db.select({
      id: ordersTable.id, order_number: ordersTable.orderNumber, status: ordersTable.status,
      total: ordersTable.total, subtotal: ordersTable.subtotal, discount: ordersTable.discount,
      shipping: ordersTable.shipping, tax: ordersTable.tax, currency: ordersTable.currency,
      payment_method: ordersTable.paymentMethod, created_at: ordersTable.createdAt,
      user_name: usersTable.name, user_email: usersTable.email,
    })
      .from(ordersTable)
      .leftJoin(usersTable, eq(ordersTable.userId, usersTable.id))
      .orderBy(desc(ordersTable.createdAt))
      .limit(limit).offset(offset),
    db.select({ count: sql<number>`count(*)::int` }).from(ordersTable),
  ]);

  res.json({ transactions: rows, total: countRes[0]?.count ?? 0, page, limit });
});

export default router;
