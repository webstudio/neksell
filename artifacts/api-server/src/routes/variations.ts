import { Router } from "express";
import { db, variationTypesTable } from "@workspace/db";
import { eq, asc } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth";

const router = Router();

router.get("/variation-types", async (_req, res): Promise<void> => {
  const rows = await db.select().from(variationTypesTable).orderBy(asc(variationTypesTable.sortOrder), asc(variationTypesTable.name));
  res.json(rows);
});

router.post("/variation-types", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const { name, values = [], sort_order = 0 } = req.body;
  if (!name) { res.status(400).json({ error: "Name required" }); return; }
  const [vt] = await db.insert(variationTypesTable).values({ name, values, sortOrder: sort_order }).returning();
  res.status(201).json(vt);
});

router.patch("/variation-types/:id", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const id = Number(req.params.id);
  const { name, values, sort_order } = req.body;
  const updates: Partial<typeof variationTypesTable.$inferInsert> = {};
  if (name !== undefined) updates.name = name;
  if (values !== undefined) updates.values = values;
  if (sort_order !== undefined) updates.sortOrder = sort_order;
  const [vt] = await db.update(variationTypesTable).set(updates).where(eq(variationTypesTable.id, id)).returning();
  if (!vt) { res.status(404).json({ error: "Variation type not found" }); return; }
  res.json(vt);
});

router.delete("/variation-types/:id", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const id = Number(req.params.id);
  const [vt] = await db.delete(variationTypesTable).where(eq(variationTypesTable.id, id)).returning();
  if (!vt) { res.status(404).json({ error: "Variation type not found" }); return; }
  res.json({ message: "Deleted" });
});

export default router;
