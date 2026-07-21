import { Router } from "express";
import { db, newsletterSubscribersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, requireRole, type AuthRequest } from "../middlewares/auth";

const router = Router();

router.post("/newsletter/subscribe", async (req, res): Promise<void> => {
  const { email } = req.body as { email?: string };
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: "Valid email address required" });
    return;
  }

  const existing = await db
    .select()
    .from(newsletterSubscribersTable)
    .where(eq(newsletterSubscribersTable.email, email.toLowerCase().trim()))
    .limit(1);

  if (existing.length > 0) {
    if (existing[0].active) {
      res.status(409).json({ error: "This email is already subscribed" });
      return;
    }
    await db
      .update(newsletterSubscribersTable)
      .set({ active: true, unsubscribedAt: null })
      .where(eq(newsletterSubscribersTable.email, email.toLowerCase().trim()));
    res.json({ message: "You've been re-subscribed successfully" });
    return;
  }

  await db
    .insert(newsletterSubscribersTable)
    .values({ email: email.toLowerCase().trim() });

  res.json({ message: "Thank you for subscribing!" });
});

router.post("/newsletter/unsubscribe", async (req, res): Promise<void> => {
  const { email } = req.body as { email?: string };
  if (!email) { res.status(400).json({ error: "Email required" }); return; }

  await db
    .update(newsletterSubscribersTable)
    .set({ active: false, unsubscribedAt: new Date() })
    .where(eq(newsletterSubscribersTable.email, email.toLowerCase().trim()));

  res.json({ message: "You have been unsubscribed" });
});

router.get("/admin/newsletter-subscribers", requireAuth, requireRole("admin"), async (_req: AuthRequest, res): Promise<void> => {
  const rows = await db
    .select()
    .from(newsletterSubscribersTable)
    .orderBy(newsletterSubscribersTable.subscribedAt);

  res.json(rows.map((r) => ({
    id: r.id,
    email: r.email,
    active: r.active,
    subscribed_at: r.subscribedAt,
    unsubscribed_at: r.unsubscribedAt,
  })));
});

router.patch("/admin/newsletter-subscribers/:id", requireAuth, requireRole("admin"), async (req: AuthRequest, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const { active } = req.body as { active?: boolean };
  if (typeof active !== "boolean") {
    res.status(400).json({ error: "active (boolean) required" });
    return;
  }
  await db
    .update(newsletterSubscribersTable)
    .set({ active, unsubscribedAt: active ? null : new Date() })
    .where(eq(newsletterSubscribersTable.id, id));
  res.json({ ok: true });
});

router.delete("/admin/newsletter-subscribers/:id", requireAuth, requireRole("admin"), async (req: AuthRequest, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  await db
    .delete(newsletterSubscribersTable)
    .where(eq(newsletterSubscribersTable.id, id));
  res.json({ ok: true });
});

export default router;
