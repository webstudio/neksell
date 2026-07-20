import { Router } from "express";
import { db, sellersTable, walletsTable, productsTable } from "@workspace/db";
import { eq, and, sql, avg, count, sum, desc } from "drizzle-orm";
import multer from "multer";
import { randomUUID } from "crypto";
import path from "path";
import { requireAuth, type AuthRequest } from "../middlewares/auth";
import { objectStorageClient } from "../lib/objectStorage";
import { recomputeSellerVerification } from "../lib/sellerVerification";

const router = Router();

const DOC_ALLOWED_TYPES = ["application/pdf", "image/jpeg", "image/png", "image/webp"];
const DOC_EXT_MAP: Record<string, string> = {
  "application/pdf": ".pdf",
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};
const uploadDocs = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 5 },
  fileFilter: (_req, file, cb) => cb(null, DOC_ALLOWED_TYPES.includes(file.mimetype)),
});

async function uploadDocToGCS(buffer: Buffer, mimetype: string): Promise<string> {
  const privateDir = process.env.PRIVATE_OBJECT_DIR;
  if (!privateDir) throw new Error("PRIVATE_OBJECT_DIR not set");

  const ext = DOC_EXT_MAP[mimetype] ?? path.extname(mimetype) ?? ".bin";
  const objectId = `${randomUUID()}${ext}`;

  const withoutLeadingSlash = privateDir.replace(/^\//, "");
  const slashIdx = withoutLeadingSlash.indexOf("/");
  const bucketName = slashIdx === -1 ? withoutLeadingSlash : withoutLeadingSlash.slice(0, slashIdx);
  const dirPrefix = slashIdx === -1 ? "" : withoutLeadingSlash.slice(slashIdx + 1);
  const objectName = dirPrefix ? `${dirPrefix}/seller-docs/${objectId}` : `seller-docs/${objectId}`;

  const bucket = objectStorageClient.bucket(bucketName);
  const file = bucket.file(objectName);
  await file.save(buffer, { contentType: mimetype, resumable: false });

  const entityId = dirPrefix ? objectName.slice(dirPrefix.length + 1) : objectName;
  return `/api/storage/objects/${entityId}`;
}

// Bootstrap seller_reviews table on first load
db.execute(sql`
  CREATE TABLE IF NOT EXISTS seller_reviews (
    id         SERIAL PRIMARY KEY,
    seller_id  INTEGER NOT NULL REFERENCES sellers(id) ON DELETE CASCADE,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    rating     INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment    TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    UNIQUE (seller_id, user_id)
  )
`).catch(() => { /* already exists */ });

function mapSeller(s: typeof sellersTable.$inferSelect) {
  return {
    id: s.id,
    user_id: s.userId,
    business_name: s.businessName,
    business_description: s.businessDescription,
    logo_url: s.logoUrl,
    banner_url: s.bannerUrl,
    country_code: s.countryCode,
    status: s.status,
    rating: s.rating,
    review_count: s.reviewCount,
    total_sales: s.totalSales,
    total_products: s.totalProducts,
    verified: s.verified,
    is_featured: s.isFeatured,
    joined_at: s.joinedAt,
    documents_status: s.documentsStatus,
  };
}

router.get("/sellers/me", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const [seller] = await db.select().from(sellersTable).where(eq(sellersTable.userId, req.user!.id));
  if (!seller) { res.status(404).json({ error: "Seller profile not found" }); return; }
  res.json(mapSeller(seller));
});

/* ── Seller verification status ── */
router.get("/sellers/me/verification", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const [seller] = await db.select().from(sellersTable).where(eq(sellersTable.userId, req.user!.id));
  if (!seller) { res.status(404).json({ error: "Seller profile not found" }); return; }

  res.json({
    status: seller.status,
    verified: seller.verified,
    email_verified: req.user!.emailVerified,
    phone_verified: req.user!.phoneVerified,
    phone: req.user!.phone,
    documents: seller.documents,
    documents_status: seller.documentsStatus,
    documents_rejection_reason: seller.documentsRejectionReason,
    documents_submitted_at: seller.documentsSubmittedAt,
    documents_reviewed_at: seller.documentsReviewedAt,
  });
});

/* ── Seller document upload for manual review ── */
router.post(
  "/sellers/me/documents",
  requireAuth,
  uploadDocs.array("files", 5),
  async (req: AuthRequest, res): Promise<void> => {
    const [seller] = await db.select().from(sellersTable).where(eq(sellersTable.userId, req.user!.id));
    if (!seller) { res.status(404).json({ error: "Seller profile not found" }); return; }

    const files = (req.files as Express.Multer.File[] | undefined) ?? [];
    if (!files.length) { res.status(400).json({ error: "No files uploaded or unsupported file type (pdf, jpg, png, webp only)" }); return; }

    try {
      const uploaded = await Promise.all(
        files.map(async (f) => ({
          url: await uploadDocToGCS(f.buffer, f.mimetype),
          filename: f.originalname,
          type: f.mimetype,
          uploaded_at: new Date().toISOString(),
        })),
      );

      const existingDocs = Array.isArray(seller.documents) ? seller.documents : [];
      const [updated] = await db
        .update(sellersTable)
        .set({
          documents: [...existingDocs, ...uploaded],
          documentsStatus: "pending",
          documentsRejectionReason: null,
          documentsSubmittedAt: new Date(),
        })
        .where(eq(sellersTable.id, seller.id))
        .returning();

      await recomputeSellerVerification(req.user!.id);

      res.json({
        documents: updated.documents,
        documents_status: updated.documentsStatus,
        message: "Documents submitted for review.",
      });
    } catch (err) {
      req.log.error({ err }, "Seller document upload failed");
      res.status(500).json({ error: "Upload failed" });
    }
  },
);

/* ── Seller portal: own profile (alias) ── */
router.get("/seller/profile", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const [seller] = await db.select().from(sellersTable).where(eq(sellersTable.userId, req.user!.id));
  if (!seller) { res.status(404).json({ error: "No seller profile. Please complete your seller registration." }); return; }
  res.json(mapSeller(seller));
});

/* ── Affiliate program settings ── */
router.get("/seller/affiliate-commission", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const [seller] = await db.select().from(sellersTable).where(eq(sellersTable.userId, req.user!.id));
  if (!seller) { res.status(404).json({ error: "Seller profile not found" }); return; }
  res.json({ commission_rate: seller.affiliateCommissionRate, affiliate_enabled: seller.affiliateEnabled });
});

router.put("/seller/affiliate-commission", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const { commission_rate, affiliate_enabled } = req.body;
  if (commission_rate !== undefined && (typeof commission_rate !== "number" || commission_rate < 0 || commission_rate > 100)) {
    res.status(400).json({ error: "commission_rate must be a number between 0 and 100" }); return;
  }
  const [seller] = await db.select().from(sellersTable).where(eq(sellersTable.userId, req.user!.id));
  if (!seller) { res.status(404).json({ error: "Seller profile not found" }); return; }
  const updates: Record<string, unknown> = {};
  if (commission_rate !== undefined) updates.affiliateCommissionRate = commission_rate;
  if (affiliate_enabled !== undefined) updates.affiliateEnabled = affiliate_enabled;
  await db.update(sellersTable).set(updates).where(eq(sellersTable.userId, req.user!.id));
  const updated = { commission_rate: commission_rate ?? seller.affiliateCommissionRate, affiliate_enabled: affiliate_enabled ?? seller.affiliateEnabled };
  res.json(updated);
});

/* ── Seller portal: own products (all statuses) ── */
router.get("/seller/products", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const [seller] = await db.select().from(sellersTable).where(eq(sellersTable.userId, req.user!.id));
  if (!seller) { res.status(403).json({ error: "Seller profile required" }); return; }

  const products = await db.select().from(productsTable)
    .where(eq(productsTable.sellerId, seller.id))
    .orderBy(desc(productsTable.createdAt));

  res.json({
    products: products.map((p) => ({
      id: p.id,
      name: p.title,
      description: p.description,
      price: p.price,
      compare_price: p.originalPrice,
      sku: p.sku,
      stock: p.stock,
      images: p.images,
      video_url: p.videoUrl,
      status: p.status,
      category_id: p.categoryId,
      is_featured: p.isFeatured,
      sales_count: p.salesCount,
      rating: p.rating,
      review_count: p.reviewCount,
      created_at: p.createdAt,
    })),
    total: products.length,
  });
});

router.get("/sellers", async (req, res): Promise<void> => {
  const page = parseInt(String(req.query.page || "1"), 10);
  const limit = parseInt(String(req.query.limit || "20"), 10);
  const offset = (page - 1) * limit;

  const conditions = [eq(sellersTable.status, "active")];
  if (req.query.featured === "true") conditions.push(eq(sellersTable.isFeatured, true));

  const whereClause = and(...conditions);
  const [sellers, countResult] = await Promise.all([
    db.select().from(sellersTable).where(whereClause)
      .orderBy(desc(sellersTable.rating), desc(sellersTable.totalSales))
      .limit(limit).offset(offset),
    db.select({ count: sql<number>`count(*)::int` }).from(sellersTable).where(whereClause),
  ]);

  res.json({ sellers: sellers.map(mapSeller), total: countResult[0]?.count ?? 0 });
});

// Seller reviews
router.get("/sellers/:id/reviews", async (req, res): Promise<void> => {
  const id = parseInt(String(req.params.id), 10);
  const rows = await db.execute(sql`
    SELECT sr.id, sr.seller_id, sr.user_id, sr.rating, sr.comment, sr.created_at,
           u.name AS user_name, u.avatar AS user_avatar
    FROM seller_reviews sr
    JOIN users u ON u.id = sr.user_id
    WHERE sr.seller_id = ${id}
    ORDER BY sr.created_at DESC
    LIMIT 50
  `);
  res.json(rows.rows);
});

router.post("/sellers/:id/reviews", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const sellerId = parseInt(String(req.params.id), 10);
  const { rating, comment } = req.body as { rating: number; comment?: string };
  if (!rating || rating < 1 || rating > 5) {
    res.status(400).json({ error: "Rating between 1 and 5 is required" }); return;
  }
  const [seller] = await db.select().from(sellersTable).where(eq(sellersTable.id, sellerId));
  if (!seller) { res.status(404).json({ error: "Seller not found" }); return; }
  if (seller.userId === req.user!.id) {
    res.status(400).json({ error: "Cannot review your own store" }); return;
  }

  await db.execute(sql`
    INSERT INTO seller_reviews (seller_id, user_id, rating, comment)
    VALUES (${sellerId}, ${req.user!.id}, ${rating}, ${comment ?? null})
    ON CONFLICT (seller_id, user_id) DO UPDATE SET rating = ${rating}, comment = ${comment ?? null}
  `);

  const statsResult = await db.execute(sql`
    SELECT AVG(rating)::float AS avg_rating, COUNT(*)::int AS cnt
    FROM seller_reviews WHERE seller_id = ${sellerId}
  `);
  const s = (statsResult as any).rows?.[0] ?? {};
  const avgRating = parseFloat(String(s.avg_rating ?? 0));
  const cnt = parseInt(String(s.cnt ?? 0), 10);

  await db.update(sellersTable)
    .set({ rating: avgRating, reviewCount: cnt })
    .where(eq(sellersTable.id, sellerId));

  res.status(201).json({ ok: true, rating, comment });
});

// Seller earnings — only for the seller themselves or admin
router.get("/sellers/:id/earnings", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const sellerId = parseInt(String(req.params.id), 10);
  const [seller] = await db.select().from(sellersTable).where(eq(sellersTable.id, sellerId));
  if (!seller) { res.status(404).json({ error: "Seller not found" }); return; }

  const isOwner = seller.userId === req.user!.id;
  const isAdmin = req.user!.role === "admin";
  if (!isOwner && !isAdmin) { res.status(403).json({ error: "Forbidden" }); return; }

  // Get wallet
  const [wallet] = await db.select().from(walletsTable).where(eq(walletsTable.userId, seller.userId));

  // Aggregate revenue from products
  const productStats = await db.execute(sql`
    SELECT
      COUNT(*)::int AS total_products,
      COUNT(*) FILTER (WHERE status = 'active')::int AS active_products,
      SUM(sales_count)::int AS total_units_sold,
      SUM(price * sales_count)::float AS gross_revenue
    FROM products WHERE seller_id = ${sellerId}
  `);
  const ps = (productStats as any).rows?.[0] ?? {};

  res.json({
    wallet: wallet
      ? {
          available_balance: wallet.availableBalance,
          pending_balance: wallet.pendingBalance,
          total_earned: wallet.totalEarned,
          total_withdrawn: wallet.totalWithdrawn,
          currency: wallet.currency,
        }
      : null,
    stats: {
      total_products: ps.total_products ?? 0,
      active_products: ps.active_products ?? 0,
      total_units_sold: ps.total_units_sold ?? 0,
      gross_revenue: parseFloat(String(ps.gross_revenue ?? 0)),
      total_sales: seller.totalSales,
    },
  });
});

router.get("/sellers/:id", async (req, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const [seller] = await db.select().from(sellersTable).where(eq(sellersTable.id, id));
  if (!seller) { res.status(404).json({ error: "Seller not found" }); return; }
  res.json(mapSeller(seller));
});

router.patch("/sellers/:id", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const [seller] = await db.select().from(sellersTable).where(eq(sellersTable.id, id));
  if (!seller) { res.status(404).json({ error: "Seller not found" }); return; }

  if (req.user!.role !== "admin" && seller.userId !== req.user!.id) {
    res.status(403).json({ error: "Forbidden" }); return;
  }

  const body = req.body as Record<string, unknown>;
  const businessName = body.businessName ?? body.business_name;
  const businessDescription = body.businessDescription ?? body.business_description;
  const logoUrl = body.logoUrl ?? body.logo_url;
  const bannerUrl = body.bannerUrl ?? body.banner_url;
  const countryCode = body.countryCode ?? body.country_code;
  const updates: Record<string, unknown> = {};
  if (businessName !== undefined) updates.businessName = businessName;
  if (businessDescription !== undefined) updates.businessDescription = businessDescription;
  if (logoUrl !== undefined) updates.logoUrl = logoUrl;
  if (bannerUrl !== undefined) updates.bannerUrl = bannerUrl;
  if (countryCode !== undefined) updates.countryCode = countryCode;

  const [updated] = await db.update(sellersTable).set(updates).where(eq(sellersTable.id, id)).returning();
  res.json(mapSeller(updated));
});

export default router;
