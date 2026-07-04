import { Router } from "express";
import { db, taxRatesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth";

const router = Router();

/* ── Public: active tax rates ── */
router.get("/tax-rates", async (_req, res): Promise<void> => {
  const rates = await db.select().from(taxRatesTable).where(eq(taxRatesTable.isActive, true));
  res.json({ tax_rates: rates.map(mapRate) });
});

const mapRate = (r: typeof taxRatesTable.$inferSelect) => ({
  id: r.id, name: r.name, rate: r.rate, region: r.region,
  is_active: r.isActive, applies_to_shipping: r.appliesToShipping,
  created_at: r.createdAt,
});

router.get("/admin/tax-rates", requireAuth, requireRole("admin"), async (_req, res): Promise<void> => {
  const rates = await db.select().from(taxRatesTable).orderBy(taxRatesTable.id);
  res.json({ tax_rates: rates.map(mapRate) });
});

router.post("/admin/tax-rates", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const { name, rate, region, is_active, applies_to_shipping } = req.body;
  const [taxRate] = await db.insert(taxRatesTable).values({
    name, rate: rate ?? 0, region: region ?? null,
    isActive: is_active ?? true,
    appliesToShipping: applies_to_shipping ?? false,
  }).returning();
  res.status(201).json(mapRate(taxRate));
});

router.patch("/admin/tax-rates/:id", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);
  const { name, rate, region, is_active, applies_to_shipping } = req.body;
  const updates: Record<string, unknown> = {};
  if (name !== undefined) updates.name = name;
  if (rate !== undefined) updates.rate = rate;
  if (region !== undefined) updates.region = region;
  if (is_active !== undefined) updates.isActive = is_active;
  if (applies_to_shipping !== undefined) updates.appliesToShipping = applies_to_shipping;
  const [taxRate] = await db.update(taxRatesTable).set(updates).where(eq(taxRatesTable.id, id)).returning();
  if (!taxRate) { res.status(404).json({ error: "Tax rate not found" }); return; }
  res.json(mapRate(taxRate));
});

router.delete("/admin/tax-rates/:id", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);
  await db.delete(taxRatesTable).where(eq(taxRatesTable.id, id));
  res.json({ message: "Tax rate deleted" });
});

export default router;
