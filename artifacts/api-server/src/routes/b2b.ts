import { Router, type Response, type NextFunction } from "express";
import multer from "multer";
import { randomUUID } from "crypto";
import path from "path";
import * as XLSX from "xlsx";
import { db, b2bVendorsTable, sellersTable, categoriesTable, productsTable, siteSettingsTable } from "@workspace/db";
import { eq, and, sql } from "drizzle-orm";
import { requireAuth, requireRole, type AuthRequest } from "../middlewares/auth";
import { objectStorageClient } from "../lib/objectStorage";
import { recomputeB2bVerification } from "../lib/b2bVerification";

const router = Router();

/* ── Helpers ────────────────────────────────────────────────────────── */

async function isB2bModuleEnabled(): Promise<boolean> {
  const [row] = await db.select({ enabled: siteSettingsTable.b2bModuleEnabled }).from(siteSettingsTable).where(eq(siteSettingsTable.id, "default"));
  return row?.enabled ?? true;
}

async function getB2bSettings(): Promise<{ enabled: boolean; minMoq: number; commissionRate: number }> {
  const [row] = await db
    .select({
      enabled: siteSettingsTable.b2bModuleEnabled,
      minMoq: siteSettingsTable.b2bMinMoq,
      commissionRate: siteSettingsTable.b2bCommissionRate,
    })
    .from(siteSettingsTable)
    .where(eq(siteSettingsTable.id, "default"));
  return {
    enabled: row?.enabled ?? true,
    minMoq: row?.minMoq ?? 1,
    commissionRate: row?.commissionRate ?? 5,
  };
}

async function requireB2bModuleEnabled(_req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  if (!(await isB2bModuleEnabled())) {
    res.status(403).json({ error: "B2B module is currently disabled.", code: "B2B_MODULE_DISABLED" });
    return;
  }
  next();
}

function mapVendor(v: typeof b2bVendorsTable.$inferSelect) {
  return {
    id: v.id,
    seller_id: v.sellerId,
    company_name: v.companyName,
    company_description: v.companyDescription,
    logo_url: v.logoUrl,
    banner_url: v.bannerUrl,
    industry: v.industry,
    country_code: v.countryCode,
    status: v.status,
    verified: v.verified,
    documents_status: v.documentsStatus,
    created_at: v.createdAt,
  };
}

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
  const objectName = dirPrefix ? `${dirPrefix}/b2b-docs/${objectId}` : `b2b-docs/${objectId}`;

  const bucket = objectStorageClient.bucket(bucketName);
  const file = bucket.file(objectName);
  await file.save(buffer, { contentType: mimetype, resumable: false });

  const entityId = dirPrefix ? objectName.slice(dirPrefix.length + 1) : objectName;
  return `/api/storage/objects/${entityId}`;
}

async function getSellerForUser(userId: number) {
  const [seller] = await db.select().from(sellersTable).where(eq(sellersTable.userId, userId));
  return seller;
}

/* ── Public: module status ──────────────────────────────────────────── */
router.get("/b2b/module-status", async (_req, res): Promise<void> => {
  const settings = await getB2bSettings();
  res.json({ enabled: settings.enabled, min_moq: settings.minMoq, commission_rate: settings.commissionRate });
});

/* ── Public: list verified vendors (for homepage carousel etc.) ──────── */
router.get("/b2b/vendors", async (req, res): Promise<void> => {
  if (!(await isB2bModuleEnabled())) { res.json({ vendors: [], total: 0 }); return; }
  const limit = parseInt(String(req.query.limit || "12"), 10);
  const rows = await db
    .select()
    .from(b2bVendorsTable)
    .where(and(eq(b2bVendorsTable.status, "active"), eq(b2bVendorsTable.verified, true)))
    .limit(limit);
  res.json({ vendors: rows.map(mapVendor), total: rows.length });
});

/* ── Public: B2B status for a seller (used on public storefronts) ─────── */
router.get("/b2b/vendors/by-seller/:sellerId", async (req, res): Promise<void> => {
  const sellerId = parseInt(String(req.params.sellerId), 10);
  if (!Number.isInteger(sellerId)) { res.status(400).json({ error: "Invalid seller id" }); return; }
  if (!(await isB2bModuleEnabled())) { res.json({ is_b2b: false, vendor_id: null, company_name: null }); return; }
  const [vendor] = await db
    .select()
    .from(b2bVendorsTable)
    .where(and(eq(b2bVendorsTable.sellerId, sellerId), eq(b2bVendorsTable.status, "active"), eq(b2bVendorsTable.verified, true)));
  if (!vendor) { res.json({ is_b2b: false, vendor_id: null, company_name: null }); return; }
  res.json({ is_b2b: true, vendor_id: vendor.id, company_name: vendor.companyName });
});

/* ── Seller: my vendor profile ────────────────────────────────────────── */
/* NOTE: must be registered before the "/b2b/vendors/:id" route below, or Express */
/* will match "me" as the :id param and fail with a NaN query. */
router.get("/b2b/vendors/me", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const seller = await getSellerForUser(req.user!.id);
  if (!seller) { res.status(404).json({ error: "Seller profile required" }); return; }
  const [vendor] = await db.select().from(b2bVendorsTable).where(eq(b2bVendorsTable.sellerId, seller.id));
  if (!vendor) { res.status(404).json({ error: "B2B vendor profile not found" }); return; }
  res.json(mapVendor(vendor));
});

/* ── Public: vendor detail + products ─────────────────────────────────── */
router.get("/b2b/vendors/:id", async (req, res): Promise<void> => {
  const id = parseInt(String(req.params.id), 10);
  if (!Number.isInteger(id)) { res.status(400).json({ error: "Invalid vendor id" }); return; }
  const [vendor] = await db
    .select()
    .from(b2bVendorsTable)
    .where(and(eq(b2bVendorsTable.id, id), eq(b2bVendorsTable.status, "active"), eq(b2bVendorsTable.verified, true)));
  if (!vendor) { res.status(404).json({ error: "Vendor not found" }); return; }
  const products = await db
    .select()
    .from(productsTable)
    .where(and(eq(productsTable.sellerId, vendor.sellerId), eq(productsTable.isB2b, true), eq(productsTable.status, "active")));
  res.json({
    ...mapVendor(vendor),
    products: products.map((p) => ({ id: p.id, name: p.title, price: p.price, moq: p.moq, images: p.images, stock: p.stock })),
  });
});

router.post("/b2b/vendors/me", requireAuth, requireB2bModuleEnabled, async (req: AuthRequest, res): Promise<void> => {
  const seller = await getSellerForUser(req.user!.id);
  if (!seller) { res.status(403).json({ error: "Seller profile required before registering as a B2B vendor.", code: "SELLER_PROFILE_REQUIRED" }); return; }

  const [existing] = await db.select().from(b2bVendorsTable).where(eq(b2bVendorsTable.sellerId, seller.id));
  if (existing) { res.status(409).json({ error: "B2B vendor profile already exists" }); return; }

  const { company_name, company_description, logo_url, banner_url, industry, country_code } = req.body;
  if (!company_name) { res.status(400).json({ error: "company_name is required" }); return; }

  const [vendor] = await db.insert(b2bVendorsTable).values({
    sellerId: seller.id,
    companyName: company_name,
    companyDescription: company_description ?? null,
    logoUrl: logo_url ?? null,
    bannerUrl: banner_url ?? null,
    industry: industry ?? null,
    countryCode: country_code ?? null,
  }).returning();

  res.status(201).json(mapVendor(vendor));
});

router.put("/b2b/vendors/me", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const seller = await getSellerForUser(req.user!.id);
  if (!seller) { res.status(404).json({ error: "Seller profile required" }); return; }
  const [vendor] = await db.select().from(b2bVendorsTable).where(eq(b2bVendorsTable.sellerId, seller.id));
  if (!vendor) { res.status(404).json({ error: "B2B vendor profile not found" }); return; }

  const { company_name, company_description, logo_url, banner_url, industry, country_code } = req.body;
  const updates: Record<string, unknown> = { updatedAt: new Date() };
  if (company_name !== undefined) updates.companyName = company_name;
  if (company_description !== undefined) updates.companyDescription = company_description;
  if (logo_url !== undefined) updates.logoUrl = logo_url;
  if (banner_url !== undefined) updates.bannerUrl = banner_url;
  if (industry !== undefined) updates.industry = industry;
  if (country_code !== undefined) updates.countryCode = country_code;

  const [updated] = await db.update(b2bVendorsTable).set(updates).where(eq(b2bVendorsTable.id, vendor.id)).returning();
  res.json(mapVendor(updated));
});

/* ── Seller: B2B verification status ──────────────────────────────────── */
router.get("/b2b/vendors/me/verification", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const seller = await getSellerForUser(req.user!.id);
  if (!seller) { res.status(404).json({ error: "Seller profile required" }); return; }
  const [vendor] = await db.select().from(b2bVendorsTable).where(eq(b2bVendorsTable.sellerId, seller.id));
  if (!vendor) { res.status(404).json({ error: "B2B vendor profile not found" }); return; }

  res.json({
    status: vendor.status,
    verified: vendor.verified,
    email_verified: req.user!.emailVerified,
    phone_verified: req.user!.phoneVerified,
    phone: req.user!.phone,
    documents: vendor.documents,
    documents_status: vendor.documentsStatus,
    documents_rejection_reason: vendor.documentsRejectionReason,
    documents_submitted_at: vendor.documentsSubmittedAt,
    documents_reviewed_at: vendor.documentsReviewedAt,
  });
});

/* ── Seller: upload B2B documents for manual review ───────────────────── */
router.post(
  "/b2b/vendors/me/documents",
  requireAuth,
  uploadDocs.array("files", 5),
  async (req: AuthRequest, res): Promise<void> => {
    const seller = await getSellerForUser(req.user!.id);
    if (!seller) { res.status(404).json({ error: "Seller profile required" }); return; }
    const [vendor] = await db.select().from(b2bVendorsTable).where(eq(b2bVendorsTable.sellerId, seller.id));
    if (!vendor) { res.status(404).json({ error: "B2B vendor profile not found" }); return; }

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

      const existingDocs = Array.isArray(vendor.documents) ? vendor.documents : [];
      const [updated] = await db
        .update(b2bVendorsTable)
        .set({
          documents: [...existingDocs, ...uploaded],
          documentsStatus: "pending",
          documentsRejectionReason: null,
          documentsSubmittedAt: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(b2bVendorsTable.id, vendor.id))
        .returning();

      await recomputeB2bVerification(req.user!.id);

      res.json({
        documents: updated.documents,
        documents_status: updated.documentsStatus,
        message: "Documents submitted for review.",
      });
    } catch (err) {
      req.log.error({ err }, "B2B document upload failed");
      res.status(500).json({ error: "Upload failed" });
    }
  },
);

/* ── Seller: bulk product template + upload (with MOQ) ────────────────── */
const bulkUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ok =
      file.mimetype === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
      file.mimetype === "application/vnd.ms-excel" ||
      file.originalname.endsWith(".xlsx") ||
      file.originalname.endsWith(".xls");
    cb(null, ok);
  },
});

router.get("/b2b/products/template", requireAuth, (_req, res): void => {
  const wb = XLSX.utils.book_new();

  const headers = ["title", "price", "moq", "original_price", "category_id", "sku", "stock", "description", "status", "tags"];
  const example = ["Bulk Cotton T-Shirts (per unit)", 4.5, 100, 6.0, 1, "SKU-B2B-001", 5000, "Wholesale cotton t-shirts, sold in bulk", "active", "apparel,wholesale"];
  const productsSheet = XLSX.utils.aoa_to_sheet([headers, example]);
  productsSheet["!cols"] = [{ wch: 32 }, { wch: 10 }, { wch: 8 }, { wch: 14 }, { wch: 12 }, { wch: 14 }, { wch: 10 }, { wch: 40 }, { wch: 10 }, { wch: 20 }];

  const instructions = [
    ["Column", "Required", "Type", "Notes"],
    ["title", "Yes", "Text", "Product name (max 255 chars)"],
    ["price", "Yes", "Number", "Per-unit selling price"],
    ["moq", "Yes", "Number", "Minimum order quantity (must be >= 1)"],
    ["original_price", "No", "Number", "Compare-at price — shown as crossed out"],
    ["category_id", "Yes", "Number", "Numeric ID from the categories list"],
    ["sku", "No", "Text", "Your internal stock-keeping unit"],
    ["stock", "No", "Number", "Stock quantity (default 0)"],
    ["description", "No", "Text", "Short product description"],
    ["status", "No", "Text", "active | draft | inactive  (default: draft)"],
    ["tags", "No", "Text", "Comma-separated tags (e.g. apparel,wholesale)"],
    [],
    ["NOTES"],
    ["• Rows with missing required fields (including moq) are skipped and reported as errors."],
    ["• You can add up to 500 rows per upload."],
    ["• All rows are created as B2B bulk products with the given minimum order quantity."],
    ["• Delete the example row before uploading."],
  ];
  const instrSheet = XLSX.utils.aoa_to_sheet(instructions);
  instrSheet["!cols"] = [{ wch: 16 }, { wch: 10 }, { wch: 10 }, { wch: 55 }];

  XLSX.utils.book_append_sheet(wb, productsSheet, "B2B Products");
  XLSX.utils.book_append_sheet(wb, instrSheet, "Instructions");

  const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
  res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  res.setHeader("Content-Disposition", 'attachment; filename="neksell-b2b-products-template.xlsx"');
  res.send(buf);
});

router.post(
  "/b2b/products/bulk",
  requireAuth,
  requireB2bModuleEnabled,
  bulkUpload.single("file"),
  async (req: AuthRequest, res): Promise<void> => {
    if (!req.file) { res.status(400).json({ error: "No file uploaded" }); return; }

    const seller = await getSellerForUser(req.user!.id);
    if (!seller) { res.status(403).json({ error: "Seller profile required" }); return; }

    const [vendor] = await db.select().from(b2bVendorsTable).where(eq(b2bVendorsTable.sellerId, seller.id));
    if (!vendor) { res.status(403).json({ error: "Please create your B2B vendor profile first.", code: "B2B_PROFILE_REQUIRED" }); return; }
    if (!vendor.verified) {
      res.status(403).json({ error: "Please complete B2B verification (email, phone, and documents) before listing bulk products.", code: "B2B_NOT_VERIFIED" });
      return;
    }

    const categories = await db.select({ id: categoriesTable.id }).from(categoriesTable);
    const validCategoryIds = new Set(categories.map((c) => c.id));
    const { minMoq } = await getB2bSettings();

    let rows: Record<string, unknown>[];
    try {
      const wb = XLSX.read(req.file.buffer, { type: "buffer" });
      const sheetName = wb.SheetNames.find((n) => n.toLowerCase() !== "instructions") ?? wb.SheetNames[0];
      const ws = wb.Sheets[sheetName];
      rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, { defval: "" });
    } catch {
      res.status(400).json({ error: "Failed to parse Excel file. Ensure it is a valid .xlsx file." });
      return;
    }

    if (rows.length === 0) { res.status(400).json({ error: "No data rows found in the sheet." }); return; }
    if (rows.length > 500) { res.status(400).json({ error: "Maximum 500 rows per upload." }); return; }

    const VALID_STATUSES = new Set(["active", "draft", "inactive"]);
    const successes: number[] = [];
    const errors: { row: number; message: string }[] = [];

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const rowNum = i + 2;

      const title = String(row.title ?? "").trim();
      const priceRaw = parseFloat(String(row.price ?? ""));
      const moqRaw = parseInt(String(row.moq ?? ""), 10);
      const originalPrice = row.original_price ? parseFloat(String(row.original_price)) : null;
      const categoryId = parseInt(String(row.category_id ?? ""), 10);
      const sku = String(row.sku ?? "").trim() || null;
      const stock = parseInt(String(row.stock ?? "0"), 10) || 0;
      const description = String(row.description ?? "").trim() || null;
      const statusRaw = String(row.status ?? "").trim().toLowerCase();
      const status = VALID_STATUSES.has(statusRaw) ? statusRaw : "draft";
      const tagsRaw = String(row.tags ?? "").trim();
      const tags = tagsRaw ? tagsRaw.split(",").map((t) => t.trim()).filter(Boolean) : [];

      if (!title) { errors.push({ row: rowNum, message: "Missing required field: title" }); continue; }
      if (isNaN(priceRaw) || priceRaw <= 0) { errors.push({ row: rowNum, message: "Invalid or missing price" }); continue; }
      if (isNaN(moqRaw) || moqRaw < 1) { errors.push({ row: rowNum, message: "Invalid or missing moq (must be a whole number >= 1)" }); continue; }
      if (moqRaw < minMoq) { errors.push({ row: rowNum, message: `moq must be at least ${minMoq} (marketplace minimum order quantity)` }); continue; }
      if (isNaN(categoryId) || !validCategoryIds.has(categoryId)) { errors.push({ row: rowNum, message: `Invalid category_id: ${row.category_id}` }); continue; }

      try {
        const [product] = await db
          .insert(productsTable)
          .values({
            sellerId: seller.id,
            title,
            description,
            price: priceRaw,
            originalPrice: originalPrice && !isNaN(originalPrice) ? originalPrice : null,
            categoryId,
            sku,
            stock,
            images: [],
            tags,
            status,
            isFeatured: false,
            isB2b: true,
            moq: moqRaw,
          })
          .returning({ id: productsTable.id });
        successes.push(product.id);
      } catch (err) {
        errors.push({ row: rowNum, message: `DB error: ${(err as Error).message}` });
      }
    }

    res.json({ created: successes.length, failed: errors.length, product_ids: successes, errors });
  },
);

/* ── Admin: vendor management ──────────────────────────────────────────── */
router.get("/admin/b2b/vendors", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const conditions = [];
  if (req.query.status) conditions.push(eq(b2bVendorsTable.status, String(req.query.status)));
  if (req.query.verified !== undefined) conditions.push(eq(b2bVendorsTable.verified, req.query.verified === "true"));
  const whereClause = conditions.length ? and(...conditions) : undefined;
  const [vendors, countResult] = await Promise.all([
    db.select().from(b2bVendorsTable).where(whereClause),
    db.select({ count: sql<number>`count(*)::int` }).from(b2bVendorsTable).where(whereClause),
  ]);
  res.json({ vendors: vendors.map(mapVendor), total: countResult[0]?.count ?? 0 });
});

router.get("/admin/b2b/vendors/:id", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const id = parseInt(String(req.params.id), 10);
  const [row] = await db
    .select({ vendor: b2bVendorsTable, seller: sellersTable })
    .from(b2bVendorsTable)
    .leftJoin(sellersTable, eq(sellersTable.id, b2bVendorsTable.sellerId))
    .where(eq(b2bVendorsTable.id, id));
  if (!row) { res.status(404).json({ error: "Vendor not found" }); return; }
  const { vendor, seller } = row;
  res.json({
    ...mapVendor(vendor),
    seller_business_name: seller?.businessName ?? null,
    documents: vendor.documents,
    documents_rejection_reason: vendor.documentsRejectionReason,
    documents_submitted_at: vendor.documentsSubmittedAt,
    documents_reviewed_at: vendor.documentsReviewedAt,
    created_at: vendor.createdAt,
  });
});

router.post("/admin/b2b/vendors/:id/approve", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const id = parseInt(String(req.params.id), 10);
  const [vendor] = await db.update(b2bVendorsTable).set({ status: "active", updatedAt: new Date() }).where(eq(b2bVendorsTable.id, id)).returning();
  if (!vendor) { res.status(404).json({ error: "Vendor not found" }); return; }
  res.json({ message: "Vendor activated" });
});

router.post("/admin/b2b/vendors/:id/reject", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const id = parseInt(String(req.params.id), 10);
  const [vendor] = await db.update(b2bVendorsTable).set({ status: "suspended", updatedAt: new Date() }).where(eq(b2bVendorsTable.id, id)).returning();
  if (!vendor) { res.status(404).json({ error: "Vendor not found" }); return; }
  res.json({ message: "Vendor suspended" });
});

router.post("/admin/b2b/vendors/:id/documents/approve", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const id = parseInt(String(req.params.id), 10);
  const [vendor] = await db
    .update(b2bVendorsTable)
    .set({ documentsStatus: "approved", documentsRejectionReason: null, documentsReviewedAt: new Date(), updatedAt: new Date() })
    .where(eq(b2bVendorsTable.id, id))
    .returning();
  if (!vendor) { res.status(404).json({ error: "Vendor not found" }); return; }
  const [seller] = await db.select().from(sellersTable).where(eq(sellersTable.id, vendor.sellerId));
  if (seller) await recomputeB2bVerification(seller.userId);
  res.json({ message: "Documents approved" });
});

router.post("/admin/b2b/vendors/:id/documents/reject", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const id = parseInt(String(req.params.id), 10);
  const { reason } = req.body as { reason?: string };
  const [vendor] = await db
    .update(b2bVendorsTable)
    .set({ documentsStatus: "rejected", documentsRejectionReason: reason ?? "Documents did not meet requirements", documentsReviewedAt: new Date(), updatedAt: new Date() })
    .where(eq(b2bVendorsTable.id, id))
    .returning();
  if (!vendor) { res.status(404).json({ error: "Vendor not found" }); return; }
  const [seller] = await db.select().from(sellersTable).where(eq(sellersTable.id, vendor.sellerId));
  if (seller) await recomputeB2bVerification(seller.userId);
  res.json({ message: "Documents rejected" });
});

export default router;
