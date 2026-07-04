import { Router } from "express";
import { db, countriesTable, siteSettingsTable } from "@workspace/db";
import { eq, asc } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth";

const router = Router();
const admin = [requireAuth, requireRole("admin")] as const;

/* ── Admin: list ALL countries (enabled + disabled) ── */
router.get("/admin/countries", ...admin, async (_req, res): Promise<void> => {
  const countries = await db
    .select()
    .from(countriesTable)
    .orderBy(asc(countriesTable.name));
  res.json({ countries: countries.map(c => ({
    id: c.id, code: c.code, name: c.name,
    currency: c.currency, currency_symbol: c.currencySymbol,
    language: c.language, language_code: c.languageCode,
    tax_rate: c.taxRate, shipping_base_rate: c.shippingBaseRate,
    commission_rate: c.commissionRate, flag_emoji: c.flagEmoji,
    is_enabled: c.isEnabled,
  })) });
});

/* ── Admin: toggle or update a country ── */
router.patch("/admin/countries/:id", ...admin, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);
  const { is_enabled, tax_rate, shipping_base_rate, commission_rate } = req.body;
  const updates: Record<string, unknown> = {};
  if (is_enabled !== undefined) updates.isEnabled = is_enabled;
  if (tax_rate !== undefined) updates.taxRate = Number(tax_rate);
  if (shipping_base_rate !== undefined) updates.shippingBaseRate = Number(shipping_base_rate);
  if (commission_rate !== undefined) updates.commissionRate = Number(commission_rate);
  const [row] = await db.update(countriesTable).set(updates).where(eq(countriesTable.id, id)).returning();
  if (!row) { res.status(404).json({ error: "Country not found" }); return; }
  res.json({ id: row.id, code: row.code, name: row.name, is_enabled: row.isEnabled });
});

/* Detect country from client IP using ip-api.com */
router.get("/geo/detect", async (req, res): Promise<void> => {
  const DEFAULT = { country_code: "US", country_name: "United States", currency: "USD", currency_symbol: "$", language_code: "en", detected: false };

  // Check if geo IP detection is enabled in site settings
  try {
    const [settings] = await db.select({ geoIpDetectionEnabled: siteSettingsTable.geoIpDetectionEnabled }).from(siteSettingsTable).where(eq(siteSettingsTable.id, "default"));
    if (settings && settings.geoIpDetectionEnabled === false) {
      res.json(DEFAULT);
      return;
    }
  } catch {
    // If we can't read settings, proceed with detection
  }

  const forwarded = req.headers["x-forwarded-for"] as string | undefined;
  const ip = forwarded ? forwarded.split(",")[0].trim() : req.socket.remoteAddress ?? "";

  // Skip geolocation for local/private IPs
  const isLocal = !ip || ip === "::1" || ip === "127.0.0.1" || ip.startsWith("10.") || ip.startsWith("192.168.") || ip.startsWith("172.");

  if (isLocal) {
    res.json(DEFAULT);
    return;
  }

  try {
    const response = await fetch(`http://ip-api.com/json/${ip}?fields=status,country,countryCode`, { signal: AbortSignal.timeout(3000) });
    const data = await response.json() as { status: string; country: string; countryCode: string };

    if (data.status !== "success") throw new Error("geo lookup failed");

    // Enrich with our countries table
    const [countryRow] = await db.select().from(countriesTable).where(eq(countriesTable.code, data.countryCode));

    res.json({
      country_code: data.countryCode,
      country_name: data.country,
      currency: countryRow?.currency ?? "USD",
      currency_symbol: countryRow?.currencySymbol ?? "$",
      language_code: countryRow?.languageCode ?? "en",
      detected: true,
    });
  } catch {
    res.json(DEFAULT);
  }
});

/* List all enabled countries */
router.get("/countries", async (_req, res): Promise<void> => {
  const countries = await db
    .select()
    .from(countriesTable)
    .where(eq(countriesTable.isEnabled, true));
  res.json({ countries: countries.map(c => ({
    id: c.id, code: c.code, name: c.name,
    currency: c.currency, currency_symbol: c.currencySymbol,
    language: c.language, language_code: c.languageCode,
    tax_rate: c.taxRate, shipping_base_rate: c.shippingBaseRate,
    commission_rate: c.commissionRate, flag_emoji: c.flagEmoji,
  })) });
});

export default router;
