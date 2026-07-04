import { Router } from "express";
import multer from "multer";
import * as XLSX from "xlsx";
import { db, productsTable, sellersTable, categoriesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../middlewares/auth";

const router = Router();
const memStorage = multer.memoryStorage();
const upload = multer({
  storage: memStorage,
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

/* ------------------------------------------------------------------ */
/*  GET /seller/products/template — download the blank Excel template  */
/* ------------------------------------------------------------------ */
router.get("/seller/products/template", requireAuth, (_req, res): void => {
  const wb = XLSX.utils.book_new();

  /* ---- Products sheet ---- */
  const headers = [
    "title", "price", "original_price", "category_id",
    "sku", "stock", "description", "status", "tags", "currency",
  ];
  const example = [
    "Wireless Headphones", 29.99, 49.99, 1,
    "SKU-001", 100, "High-quality wireless headphones with noise cancellation", "active", "electronics,audio", "USD",
  ];
  const productsSheet = XLSX.utils.aoa_to_sheet([headers, example]);

  /* Column widths */
  productsSheet["!cols"] = [
    { wch: 30 }, { wch: 10 }, { wch: 14 }, { wch: 12 },
    { wch: 12 }, { wch: 8 }, { wch: 40 }, { wch: 10 }, { wch: 20 }, { wch: 10 },
  ];

  /* ---- Instructions sheet ---- */
  const instructions = [
    ["Column", "Required", "Type", "Notes"],
    ["title", "Yes", "Text", "Product name (max 255 chars)"],
    ["price", "Yes", "Number", "Selling price (e.g. 29.99)"],
    ["original_price", "No", "Number", "Compare-at price — shown as crossed out"],
    ["category_id", "Yes", "Number", "Numeric ID from the categories list"],
    ["sku", "No", "Text", "Your internal stock-keeping unit"],
    ["stock", "No", "Number", "Stock quantity (default 0)"],
    ["description", "No", "Text", "Short product description"],
    ["status", "No", "Text", "active | draft | inactive  (default: draft)"],
    ["tags", "No", "Text", "Comma-separated tags (e.g. electronics,audio)"],
    ["currency", "No", "Text", "3-letter currency code (default: USD)"],
    [],
    ["NOTES"],
    ["• Rows with missing required fields are skipped and reported as errors."],
    ["• You can add up to 500 rows per upload."],
    ["• status defaults to 'draft' if empty or invalid."],
    ["• Delete the example row before uploading."],
  ];
  const instrSheet = XLSX.utils.aoa_to_sheet(instructions);
  instrSheet["!cols"] = [{ wch: 16 }, { wch: 10 }, { wch: 10 }, { wch: 55 }];

  XLSX.utils.book_append_sheet(wb, productsSheet, "Products");
  XLSX.utils.book_append_sheet(wb, instrSheet, "Instructions");

  const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
  res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  res.setHeader("Content-Disposition", 'attachment; filename="neksell-products-template.xlsx"');
  res.send(buf);
});

/* ------------------------------------------------------------------ */
/*  POST /seller/products/bulk — parse xlsx and create products        */
/* ------------------------------------------------------------------ */
router.post(
  "/seller/products/bulk",
  requireAuth,
  upload.single("file"),
  async (req: AuthRequest, res): Promise<void> => {
    if (!req.file) {
      res.status(400).json({ error: "No file uploaded" });
      return;
    }

    /* Resolve seller record */
    const [seller] = await db.select().from(sellersTable).where(eq(sellersTable.userId, req.user!.id));
    if (!seller) {
      res.status(403).json({ error: "Seller profile required" });
      return;
    }

    /* Get all valid category IDs */
    const categories = await db.select({ id: categoriesTable.id }).from(categoriesTable);
    const validCategoryIds = new Set(categories.map((c) => c.id));

    /* Parse workbook */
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

    if (rows.length === 0) {
      res.status(400).json({ error: "No data rows found in the sheet." });
      return;
    }
    if (rows.length > 500) {
      res.status(400).json({ error: "Maximum 500 rows per upload." });
      return;
    }

    const VALID_STATUSES = new Set(["active", "draft", "inactive"]);

    const successes: number[] = [];
    const errors: { row: number; message: string }[] = [];

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const rowNum = i + 2; /* 1-indexed, +1 for header */

      const title = String(row.title ?? "").trim();
      const priceRaw = parseFloat(String(row.price ?? ""));
      const originalPrice = row.original_price ? parseFloat(String(row.original_price)) : null;
      const categoryId = parseInt(String(row.category_id ?? ""), 10);
      const sku = String(row.sku ?? "").trim() || null;
      const stock = parseInt(String(row.stock ?? "0"), 10) || 0;
      const description = String(row.description ?? "").trim() || null;
      const statusRaw = String(row.status ?? "").trim().toLowerCase();
      const status = VALID_STATUSES.has(statusRaw) ? statusRaw : "draft";
      const tagsRaw = String(row.tags ?? "").trim();
      const tags = tagsRaw ? tagsRaw.split(",").map((t) => t.trim()).filter(Boolean) : [];
      const currency = String(row.currency ?? "USD").trim().toUpperCase() || "USD";

      /* Validate required fields */
      if (!title) {
        errors.push({ row: rowNum, message: "Missing required field: title" });
        continue;
      }
      if (isNaN(priceRaw) || priceRaw <= 0) {
        errors.push({ row: rowNum, message: "Invalid or missing price" });
        continue;
      }
      if (isNaN(categoryId) || !validCategoryIds.has(categoryId)) {
        errors.push({ row: rowNum, message: `Invalid category_id: ${row.category_id}` });
        continue;
      }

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
            currency,
            isFeatured: false,
          })
          .returning({ id: productsTable.id });
        successes.push(product.id);
      } catch (err) {
        errors.push({ row: rowNum, message: `DB error: ${(err as Error).message}` });
      }
    }

    res.json({
      created: successes.length,
      failed: errors.length,
      product_ids: successes,
      errors,
    });
  },
);

export default router;
