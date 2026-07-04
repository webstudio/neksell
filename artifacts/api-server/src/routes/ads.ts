import { Router } from "express";
import { db, adPackagesTable, adCampaignsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../middlewares/auth";

const router = Router();

router.get("/ads/packages", async (_req, res): Promise<void> => {
  const packages = await db.select().from(adPackagesTable).where(eq(adPackagesTable.isActive, true));
  res.json(packages);
});

router.get("/ads/campaigns", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const conditions = req.user!.role !== "admin" ? [eq(adCampaignsTable.userId, req.user!.id)] : [];
  const campaigns = await db.select().from(adCampaignsTable).where(conditions.length ? and(...conditions) : undefined);
  res.json(campaigns);
});

router.post("/ads/campaigns", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const { package_id, name, type, title, description, imageUrl, targetUrl, placement, startDate, endDate } = req.body;
  if (!package_id || !name || !type || !placement) {
    res.status(400).json({ error: "package_id, name, type, and placement required" }); return;
  }
  const [campaign] = await db
    .insert(adCampaignsTable)
    .values({ userId: req.user!.id, packageId: package_id, name, type, title, description, imageUrl, targetUrl, placement, startDate, endDate })
    .returning();
  res.status(201).json(campaign);
});

export default router;
