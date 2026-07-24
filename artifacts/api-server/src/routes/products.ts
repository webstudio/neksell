import { Router } from "express";
import { db, productsTable, sellersTable, categoriesTable, reviewsTable, usersTable, productVariantsTable, siteSettingsTable } from "@workspace/db";
import { eq, like, and, gte, lte, desc, asc, sql } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../middlewares/auth";

const router = Router();

function mapVariant(v: typeof productVariantsTable.$inferSelect) {
  return {
    id: v.id,
    product_id: v.productId,
    attribute_name: v.attributeName,
    attribute_value: v.attributeValue,
    sku: v.sku,
    price_modifier: v.priceModifier,
    stock: v.stock,
    image_url: v.imageUrl,
    sort_order: v.sortOrder,
  };
}

const SUPPORTED_LANGS = ["en", "ar", "id", "zh", "ur"];

// Apply translation overlay from the translations JSONB column
function applyProductTranslation(base: Record<string, unknown>, translations: unknown, lang?: string): Record<string, unknown> {
  if (!lang || lang === "en" || !translations || typeof translations !== "object") return base;
  const t = (translations as Record<string, Record<string, string>>)[lang];
  if (!t) return base;
  return { ...base, ...(t.name ? { name: t.name } : {}), ...(t.description ? { description: t.description } : {}) };
}

// Helper: map DB product to API shape (title -> name)
function mapProduct(
  p: typeof productsTable.$inferSelect,
  s?: typeof sellersTable.$inferSelect | null,
  lang?: string,
) {
  const base = {
    id: p.id,
    seller_id: p.sellerId,
    category_id: p.categoryId,
    name: p.title,
    slug: p.title.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, ""),
    description: p.description,
    price: p.price,
    compare_price: p.originalPrice,
    sku: p.sku,
    stock: p.stock,
    images: p.images,
    video_url: p.videoUrl ?? null,
    status: p.status,
    is_featured: p.isFeatured,
    is_b2b: p.isB2b,
    moq: p.moq,
    tags: p.tags,
    sales_count: p.salesCount,
    rating: p.rating,
    review_count: p.reviewCount,
    created_at: p.createdAt,
    seller: s ? { id: s.id, business_name: s.businessName } : undefined,
    translations: p.translations ?? {},
  } as Record<string, unknown>;
  return applyProductTranslation(base, p.translations, lang);
}

router.get("/products/featured", async (req, res): Promise<void> => {
  const lang = typeof req.query.lang === "string" ? req.query.lang : undefined;
  const rows = await db
    .select({ product: productsTable, seller: sellersTable })
    .from(productsTable)
    .leftJoin(sellersTable, eq(productsTable.sellerId, sellersTable.id))
    .where(and(eq(productsTable.isFeatured, true), eq(productsTable.status, "active")))
    .limit(8);
  res.json(rows.map(({ product, seller }) => mapProduct(product, seller, lang)));
});

router.get("/products", async (req, res): Promise<void> => {
  const page = parseInt(String(req.query.page || "1"), 10);
  const limit = parseInt(String(req.query.limit || "20"), 10);
  const offset = (page - 1) * limit;

  const conditions = [];
  conditions.push(eq(productsTable.status, "active"));

  if (req.query.category_id) {
    conditions.push(eq(productsTable.categoryId, parseInt(String(req.query.category_id), 10)));
  }
  if (req.query.seller_id) {
    conditions.push(eq(productsTable.sellerId, parseInt(String(req.query.seller_id), 10)));
  }
  if (req.query.search) {
    conditions.push(like(productsTable.title, `%${String(req.query.search)}%`));
  }
  if (req.query.min_price) {
    conditions.push(gte(productsTable.price, parseFloat(String(req.query.min_price))));
  }
  if (req.query.max_price) {
    conditions.push(lte(productsTable.price, parseFloat(String(req.query.max_price))));
  }
  if (req.query.is_b2b !== undefined) {
    conditions.push(eq(productsTable.isB2b, String(req.query.is_b2b) === "true"));
  }

  const whereClause = and(...conditions);

  let orderBy;
  switch (req.query.sort) {
    case "price_asc": orderBy = asc(productsTable.price); break;
    case "price_desc": orderBy = desc(productsTable.price); break;
    case "popular": orderBy = desc(productsTable.salesCount); break;
    default: orderBy = desc(productsTable.createdAt);
  }

  const [rows, countResult] = await Promise.all([
    db
      .select({ product: productsTable, seller: sellersTable })
      .from(productsTable)
      .leftJoin(sellersTable, eq(productsTable.sellerId, sellersTable.id))
      .where(whereClause)
      .orderBy(orderBy)
      .limit(limit)
      .offset(offset),
    db.select({ count: sql<number>`count(*)::int` }).from(productsTable).where(whereClause),
  ]);

  const lang = typeof req.query.lang === "string" ? req.query.lang : undefined;
  res.json({ products: rows.map(({ product, seller }) => mapProduct(product, seller, lang)), total: countResult[0]?.count ?? 0, page, limit });
});

router.get("/products/:id", async (req, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, id));
  if (!product) { res.status(404).json({ error: "Product not found" }); return; }

  const [sellerRow] = await db.select().from(sellersTable).where(eq(sellersTable.id, product.sellerId));
  const seller = sellerRow ? {
    id: sellerRow.id,
    business_name: sellerRow.businessName,
    logo_url: sellerRow.logoUrl,
    verified: sellerRow.verified,
    rating: sellerRow.rating,
    review_count: sellerRow.reviewCount,
  } : null;
  const [category] = product.categoryId
    ? await db.select().from(categoriesTable).where(eq(categoriesTable.id, product.categoryId))
    : [null];

  const reviewRows = await db
    .select({ review: reviewsTable, user: usersTable })
    .from(reviewsTable)
    .innerJoin(usersTable, eq(reviewsTable.userId, usersTable.id))
    .where(eq(reviewsTable.productId, id))
    .limit(10);

  const reviews = reviewRows.map(({ review, user }) => ({
    id: review.id,
    product_id: review.productId,
    user_id: review.userId,
    rating: review.rating,
    title: review.title,
    body: review.comment,
    verified_purchase: review.verified,
    helpful_votes: review.helpful,
    created_at: review.createdAt,
    user: { id: user.id, name: user.name, avatar: user.avatar },
  }));

  const variantRows = await db
    .select()
    .from(productVariantsTable)
    .where(eq(productVariantsTable.productId, id))
    .orderBy(asc(productVariantsTable.sortOrder), asc(productVariantsTable.id));

  const lang = typeof req.query.lang === "string" ? req.query.lang : undefined;
  res.json({ ...mapProduct(product, null, lang), seller, category, reviews, variants: variantRows.map(mapVariant) });
});

router.post("/products", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const [seller] = await db.select().from(sellersTable).where(eq(sellersTable.userId, req.user!.id));
  if (!seller) { res.status(403).json({ error: "Seller profile required" }); return; }
  if (seller.status === "suspended") {
    res.status(403).json({ error: "Your seller account is suspended. Contact support for assistance.", code: "SELLER_SUSPENDED" });
    return;
  }
  if (!seller.verified) {
    res.status(403).json({
      error: "Please complete email, phone, and document verification before listing products.",
      code: "SELLER_NOT_VERIFIED",
    });
    return;
  }

  const { name, description, price, compare_price, sku, stock = 0, category_id, images = [], video_url, status = "draft", is_featured = false, tags = [] } = req.body;
  if (!name || !price) { res.status(400).json({ error: "Name and price required" }); return; }
  if (!category_id) { res.status(400).json({ error: "Category is required" }); return; }

  const [product] = await db
    .insert(productsTable)
    .values({ sellerId: seller.id, title: name, description, price, originalPrice: compare_price, sku, stock, categoryId: category_id, images, videoUrl: video_url ?? null, status, isFeatured: is_featured, tags })
    .returning();

  res.status(201).json(mapProduct(product));
});

router.patch("/products/:id", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, id));
  if (!product) { res.status(404).json({ error: "Product not found" }); return; }

  if (req.user!.role !== "admin") {
    const [seller] = await db.select().from(sellersTable).where(eq(sellersTable.userId, req.user!.id));
    if (!seller || seller.id !== product.sellerId) { res.status(403).json({ error: "Forbidden" }); return; }
  }

  const { name, description, price, compare_price, sku, stock, category_id, images, video_url, status, is_featured, tags, is_b2b, moq } = req.body;

  const willBeB2b = is_b2b !== undefined ? Boolean(is_b2b) : product.isB2b;
  const effectiveMoq = moq !== undefined ? moq : product.moq;
  if (willBeB2b) {
    const [settingsRow] = await db
      .select({ minMoq: siteSettingsTable.b2bMinMoq })
      .from(siteSettingsTable)
      .where(eq(siteSettingsTable.id, "default"));
    const minMoq = settingsRow?.minMoq ?? 1;
    if (!Number.isInteger(effectiveMoq) || effectiveMoq < minMoq) {
      res.status(400).json({ error: `B2B products require a minimum order quantity (moq) of at least ${minMoq}` });
      return;
    }
  }

  const updates: Record<string, unknown> = {};
  if (name !== undefined) updates.title = name;
  if (description !== undefined) updates.description = description;
  if (price !== undefined) updates.price = price;
  if (compare_price !== undefined) updates.originalPrice = compare_price;
  if (sku !== undefined) updates.sku = sku;
  if (stock !== undefined) updates.stock = stock;
  if (category_id !== undefined) updates.categoryId = category_id;
  if (images !== undefined) updates.images = images;
  if (video_url !== undefined) updates.videoUrl = video_url || null;
  if (status !== undefined) updates.status = status;
  if (is_featured !== undefined) updates.isFeatured = is_featured;
  if (tags !== undefined) updates.tags = tags;
  if (is_b2b !== undefined) updates.isB2b = is_b2b;
  if (moq !== undefined) updates.moq = moq || null;

  const [updated] = await db.update(productsTable).set(updates).where(eq(productsTable.id, id)).returning();
  res.json(mapProduct(updated));
});

// ── Product variants ──────────────────────────────────────────────
router.get("/products/:id/variants", async (req, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const rows = await db
    .select()
    .from(productVariantsTable)
    .where(eq(productVariantsTable.productId, id))
    .orderBy(asc(productVariantsTable.sortOrder), asc(productVariantsTable.id));
  res.json(rows.map(mapVariant));
});

router.put("/products/:id/variants", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, id));
  if (!product) { res.status(404).json({ error: "Product not found" }); return; }

  if (req.user!.role !== "admin") {
    const [seller] = await db.select().from(sellersTable).where(eq(sellersTable.userId, req.user!.id));
    if (!seller || seller.id !== product.sellerId) { res.status(403).json({ error: "Forbidden" }); return; }
  }

  const variants = Array.isArray(req.body?.variants) ? req.body.variants : [];

  const rows = await db.transaction(async (tx) => {
    await tx.delete(productVariantsTable).where(eq(productVariantsTable.productId, id));
    if (variants.length === 0) return [];
    const values = variants
      .filter((v: any) => v && v.attribute_name && v.attribute_value)
      .map((v: any, idx: number) => ({
        productId: id,
        attributeName: String(v.attribute_name),
        attributeValue: String(v.attribute_value),
        sku: v.sku ?? null,
        priceModifier: Number(v.price_modifier) || 0,
        stock: Number.isFinite(Number(v.stock)) ? Number(v.stock) : 0,
        imageUrl: v.image_url ?? null,
        sortOrder: Number.isFinite(Number(v.sort_order)) ? Number(v.sort_order) : idx,
      }));
    if (values.length === 0) return [];
    return tx.insert(productVariantsTable).values(values).returning();
  });

  res.json(rows.map(mapVariant));
});

router.delete("/products/:id", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, id));
  if (!product) { res.status(404).json({ error: "Product not found" }); return; }

  if (req.user!.role !== "admin") {
    const [seller] = await db.select().from(sellersTable).where(eq(sellersTable.userId, req.user!.id));
    if (!seller || seller.id !== product.sellerId) { res.status(403).json({ error: "Forbidden" }); return; }
  }

  await db.delete(productsTable).where(eq(productsTable.id, id));
  res.json({ message: "Product deleted" });
});

/* ── Admin: save translations for a product ── */
router.patch("/admin/products/:id/translations", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  if (req.user!.role !== "admin") { res.status(403).json({ error: "Forbidden" }); return; }
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const { lang, name, description } = req.body as { lang: string; name?: string; description?: string };
  if (!lang) { res.status(400).json({ error: "lang required" }); return; }

  const [existing] = await db.select().from(productsTable).where(eq(productsTable.id, id));
  if (!existing) { res.status(404).json({ error: "Product not found" }); return; }

  const translations: Record<string, Record<string, string>> = (existing.translations as Record<string, Record<string, string>> | null) ?? {};
  translations[lang] = {
    ...(translations[lang] ?? {}),
    ...(name !== undefined ? { name } : {}),
    ...(description !== undefined ? { description } : {}),
  };

  await db.update(productsTable).set({ translations }).where(eq(productsTable.id, id));
  res.json({ ok: true });
});

export default router;
