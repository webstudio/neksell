import { Router } from "express";
import { db, shippingZonesTable, shippingMethodsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth";

const router = Router();

const mapZone = (z: typeof shippingZonesTable.$inferSelect) => ({
  id: z.id, name: z.name, description: z.description,
  countries: z.countries, is_active: z.isActive,
  created_at: z.createdAt, updated_at: z.updatedAt,
});

const mapMethod = (m: typeof shippingMethodsTable.$inferSelect) => ({
  id: m.id, zone_id: m.zoneId, name: m.name, description: m.description,
  carrier: m.carrier, price: m.price,
  estimated_days_min: m.estimatedDaysMin, estimated_days_max: m.estimatedDaysMax,
  is_free_above: m.isFreeAbove, is_active: m.isActive,
  created_at: m.createdAt, updated_at: m.updatedAt,
});

/* ── Zones ── */
router.get("/admin/shipping/zones", requireAuth, requireRole("admin"), async (_req, res): Promise<void> => {
  const zones = await db.select().from(shippingZonesTable).orderBy(shippingZonesTable.id);
  res.json({ zones: zones.map(mapZone) });
});

router.post("/admin/shipping/zones", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const { name, description, countries, is_active } = req.body;
  const [zone] = await db.insert(shippingZonesTable).values({
    name, description, countries: countries ?? [],
    isActive: is_active ?? true,
  }).returning();
  res.status(201).json(mapZone(zone));
});

router.patch("/admin/shipping/zones/:id", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);
  const { name, description, countries, is_active } = req.body;
  const updates: Record<string, unknown> = { updatedAt: new Date() };
  if (name !== undefined) updates.name = name;
  if (description !== undefined) updates.description = description;
  if (countries !== undefined) updates.countries = countries;
  if (is_active !== undefined) updates.isActive = is_active;
  const [zone] = await db.update(shippingZonesTable).set(updates).where(eq(shippingZonesTable.id, id)).returning();
  if (!zone) { res.status(404).json({ error: "Zone not found" }); return; }
  res.json(mapZone(zone));
});

router.delete("/admin/shipping/zones/:id", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);
  await db.delete(shippingMethodsTable).where(eq(shippingMethodsTable.zoneId, id));
  await db.delete(shippingZonesTable).where(eq(shippingZonesTable.id, id));
  res.json({ message: "Zone deleted" });
});

/* ── Methods ── */
router.get("/admin/shipping/zones/:zoneId/methods", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const zoneId = parseInt(req.params.zoneId as string, 10);
  const methods = await db.select().from(shippingMethodsTable).where(eq(shippingMethodsTable.zoneId, zoneId));
  res.json({ methods: methods.map(mapMethod) });
});

router.post("/admin/shipping/zones/:zoneId/methods", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const zoneId = parseInt(req.params.zoneId as string, 10);
  const { name, description, carrier, price, estimated_days_min, estimated_days_max, is_free_above, is_active } = req.body;
  const [method] = await db.insert(shippingMethodsTable).values({
    zoneId, name, description, carrier,
    price: price ?? 0,
    estimatedDaysMin: estimated_days_min ?? 1,
    estimatedDaysMax: estimated_days_max ?? 7,
    isFreeAbove: is_free_above ?? null,
    isActive: is_active ?? true,
  }).returning();
  res.status(201).json(mapMethod(method));
});

router.patch("/admin/shipping/methods/:id", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);
  const { name, description, carrier, price, estimated_days_min, estimated_days_max, is_free_above, is_active } = req.body;
  const updates: Record<string, unknown> = { updatedAt: new Date() };
  if (name !== undefined) updates.name = name;
  if (description !== undefined) updates.description = description;
  if (carrier !== undefined) updates.carrier = carrier;
  if (price !== undefined) updates.price = price;
  if (estimated_days_min !== undefined) updates.estimatedDaysMin = estimated_days_min;
  if (estimated_days_max !== undefined) updates.estimatedDaysMax = estimated_days_max;
  if (is_free_above !== undefined) updates.isFreeAbove = is_free_above;
  if (is_active !== undefined) updates.isActive = is_active;
  const [method] = await db.update(shippingMethodsTable).set(updates).where(eq(shippingMethodsTable.id, id)).returning();
  if (!method) { res.status(404).json({ error: "Method not found" }); return; }
  res.json(mapMethod(method));
});

router.delete("/admin/shipping/methods/:id", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);
  await db.delete(shippingMethodsTable).where(eq(shippingMethodsTable.id, id));
  res.json({ message: "Method deleted" });
});

export default router;
