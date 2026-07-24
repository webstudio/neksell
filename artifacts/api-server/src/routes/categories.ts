import { Router } from "express";
import { db, categoriesTable, productsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth";

const router = Router();

type TranslationMap = Record<string, Record<string, string>>;

function mapCategory(c: typeof categoriesTable.$inferSelect, productCount = 0, lang?: string) {
  const translations = c.translations as TranslationMap | null | undefined;
  const t = lang && lang !== "en" && translations ? translations[lang] : undefined;
  return {
    id: c.id,
    name: (t?.name || c.name),
    slug: c.slug,
    description: (t?.description || c.description),
    image_url: c.imageUrl,
    parent_id: c.parentId,
    sort_order: 0,
    product_count: productCount,
    translations: c.translations ?? {},
  };
}

router.get("/categories", async (req, res): Promise<void> => {
  const lang = typeof req.query.lang === "string" ? req.query.lang : undefined;
  const cats = await db.select().from(categoriesTable);
  const counts = await db
    .select({ categoryId: productsTable.categoryId, count: sql<number>`count(*)::int` })
    .from(productsTable)
    .where(eq(productsTable.status, "active"))
    .groupBy(productsTable.categoryId);

  const countMap = new Map(counts.map((c) => [c.categoryId, c.count]));
  res.json(cats.map((c) => mapCategory(c, countMap.get(c.id) ?? 0, lang)));
});

router.post("/categories", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const { name, description, imageUrl, parentId } = req.body;
  if (!name) { res.status(400).json({ error: "Name required" }); return; }
  const slug = name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
  const [cat] = await db.insert(categoriesTable).values({ name, slug, description, imageUrl, parentId }).returning();
  res.status(201).json(mapCategory(cat, 0));
});

router.patch("/categories/:id", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const { name, description, imageUrl, parentId } = req.body;
  const updates: Record<string, unknown> = {};
  if (name !== undefined) { updates.name = name; updates.slug = name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, ""); }
  if (description !== undefined) updates.description = description;
  if (imageUrl !== undefined) updates.imageUrl = imageUrl;
  if (parentId !== undefined) updates.parentId = parentId;
  const [cat] = await db.update(categoriesTable).set(updates).where(eq(categoriesTable.id, id)).returning();
  if (!cat) { res.status(404).json({ error: "Category not found" }); return; }
  res.json(mapCategory(cat, 0));
});

router.delete("/categories/:id", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const [cat] = await db.delete(categoriesTable).where(eq(categoriesTable.id, id)).returning();
  if (!cat) { res.status(404).json({ error: "Category not found" }); return; }
  res.json({ message: "Category deleted" });
});

/* ── Admin: save translations for a category ── */
router.patch("/admin/categories/:id/translations", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const { lang, name, description } = req.body as { lang: string; name?: string; description?: string };
  if (!lang) { res.status(400).json({ error: "lang required" }); return; }

  const [existing] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, id));
  if (!existing) { res.status(404).json({ error: "Category not found" }); return; }

  const translations: Record<string, Record<string, string>> = (existing.translations as Record<string, Record<string, string>> | null) ?? {};
  translations[lang] = { ...(translations[lang] ?? {}), ...(name !== undefined ? { name } : {}), ...(description !== undefined ? { description } : {}) };

  await db.update(categoriesTable).set({ translations }).where(eq(categoriesTable.id, id));
  res.json({ ok: true });
});

export default router;
