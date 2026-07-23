import { Router } from "express";
import { db, newsletterSubscribersTable, usersTable, sellersTable, affiliatesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth, requireRole, type AuthRequest } from "../middlewares/auth";
import { sendEmail } from "../lib/email";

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

// ── Admin: preview recipient count by audience ────────────────────────────
router.get("/admin/newsletter/audience-count", requireAuth, requireRole("admin"), async (req: AuthRequest, res): Promise<void> => {
  const audience = (req.query.audience as string) ?? "subscribers";
  let count = 0;

  if (audience === "subscribers") {
    const rows = await db.select({ id: newsletterSubscribersTable.id })
      .from(newsletterSubscribersTable)
      .where(eq(newsletterSubscribersTable.active, true));
    count = rows.length;
  } else if (audience === "buyers") {
    const rows = await db.select({ id: usersTable.id })
      .from(usersTable)
      .where(and(eq(usersTable.role, "buyer"), eq(usersTable.status, "active")));
    count = rows.length;
  } else if (audience === "sellers") {
    const rows = await db.select({ id: usersTable.id })
      .from(usersTable)
      .where(and(eq(usersTable.role, "seller"), eq(usersTable.status, "active")));
    count = rows.length;
  } else if (audience === "affiliates") {
    const rows = await db.select({ id: affiliatesTable.id })
      .from(affiliatesTable)
      .innerJoin(usersTable, eq(affiliatesTable.userId, usersTable.id))
      .where(and(eq(affiliatesTable.status, "active"), eq(usersTable.status, "active")));
    count = rows.length;
  } else if (audience === "all_users") {
    const rows = await db.select({ id: usersTable.id })
      .from(usersTable)
      .where(eq(usersTable.status, "active"));
    count = rows.length;
  }

  res.json({ count });
});

// ── Admin: send newsletter campaign ──────────────────────────────────────
router.post("/admin/newsletter/send", requireAuth, requireRole("admin"), async (req: AuthRequest, res): Promise<void> => {
  const { subject, body, audience } = req.body as {
    subject?: string;
    body?: string;
    audience?: string;
  };

  if (!subject?.trim()) { res.status(400).json({ error: "Subject is required" }); return; }
  if (!body?.trim()) { res.status(400).json({ error: "Email body is required" }); return; }

  const validAudiences = ["subscribers", "buyers", "sellers", "affiliates", "all_users"];
  if (!audience || !validAudiences.includes(audience)) {
    res.status(400).json({ error: "Valid audience is required" });
    return;
  }

  // Collect recipient emails
  let emails: string[] = [];

  if (audience === "subscribers") {
    const rows = await db.select({ email: newsletterSubscribersTable.email })
      .from(newsletterSubscribersTable)
      .where(eq(newsletterSubscribersTable.active, true));
    emails = rows.map(r => r.email);
  } else if (audience === "buyers") {
    const rows = await db.select({ email: usersTable.email })
      .from(usersTable)
      .where(and(eq(usersTable.role, "buyer"), eq(usersTable.status, "active")));
    emails = rows.map(r => r.email);
  } else if (audience === "sellers") {
    const rows = await db.select({ email: usersTable.email })
      .from(usersTable)
      .where(and(eq(usersTable.role, "seller"), eq(usersTable.status, "active")));
    emails = rows.map(r => r.email);
  } else if (audience === "affiliates") {
    const rows = await db.select({ email: usersTable.email })
      .from(affiliatesTable)
      .innerJoin(usersTable, eq(affiliatesTable.userId, usersTable.id))
      .where(and(eq(affiliatesTable.status, "active"), eq(usersTable.status, "active")));
    emails = rows.map(r => r.email);
  } else if (audience === "all_users") {
    const rows = await db.select({ email: usersTable.email })
      .from(usersTable)
      .where(eq(usersTable.status, "active"));
    emails = rows.map(r => r.email);
  }

  if (emails.length === 0) {
    res.status(400).json({ error: "No recipients found for the selected audience" });
    return;
  }

  // Build HTML email from body (support plain text or HTML passthrough)
  const isHtml = body.trimStart().startsWith("<");
  const htmlBody = isHtml ? body : body
    .split("\n\n")
    .map(p => `<p style="color:#374151;font-size:15px;line-height:1.7;margin:0 0 16px">${p.replace(/\n/g, "<br/>")}</p>`)
    .join("");

  const html = `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/></head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:Arial,sans-serif">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f5;padding:32px 16px">
<tr><td align="center">
<table width="580" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08)">
  <tr><td style="background:linear-gradient(135deg,#f97316,#fb923c);padding:28px 32px;text-align:center">
    <h1 style="color:#fff;margin:0;font-size:26px;font-weight:800">NekSell</h1>
  </td></tr>
  <tr><td style="padding:36px 40px">
    ${htmlBody}
  </td></tr>
  <tr><td style="background:#f9fafb;padding:20px;text-align:center">
    <p style="color:#9ca3af;font-size:12px;margin:0">
      © ${new Date().getFullYear()} NekSell Marketplace · You're receiving this because you have an account or subscription with us.
    </p>
  </td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;

  // Send to all recipients (fire-and-forget with per-send error tolerance)
  let sent = 0;
  let failed = 0;
  for (const email of emails) {
    try {
      await sendEmail({ to: email, subject: subject.trim(), html });
      sent++;
    } catch {
      failed++;
    }
  }

  res.json({ sent, failed, total: emails.length });
});

export default router;
