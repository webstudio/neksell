import { Router } from "express";
import { db, unitsTable } from "@workspace/db";
import { eq, asc } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth";

const router = Router();

router.get("/units", async (_req, res): Promise<void> => {
  const rows = await db.select().from(unitsTable).orderBy(asc(unitsTable.sortOrder), asc(unitsTable.name));
  res.json(rows);
});

router.post("/units", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const { name, abbreviation, type = "general", sort_order = 0 } = req.body;
  if (!name) { res.status(400).json({ error: "Name required" }); return; }
  const [unit] = await db.insert(unitsTable).values({ name, abbreviation, type, sortOrder: sort_order }).returning();
  res.status(201).json(unit);
});

router.patch("/units/:id", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const id = Number(req.params.id);
  const { name, abbreviation, type, sort_order } = req.body;
  const updates: Partial<typeof unitsTable.$inferInsert> = {};
  if (name !== undefined) updates.name = name;
  if (abbreviation !== undefined) updates.abbreviation = abbreviation;
  if (type !== undefined) updates.type = type;
  if (sort_order !== undefined) updates.sortOrder = sort_order;
  const [unit] = await db.update(unitsTable).set(updates).where(eq(unitsTable.id, id)).returning();
  if (!unit) { res.status(404).json({ error: "Unit not found" }); return; }
  res.json(unit);
});

router.delete("/units/:id", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const id = Number(req.params.id);
  const [unit] = await db.delete(unitsTable).where(eq(unitsTable.id, id)).returning();
  if (!unit) { res.status(404).json({ error: "Unit not found" }); return; }
  res.json({ message: "Deleted" });
});

export default router;
