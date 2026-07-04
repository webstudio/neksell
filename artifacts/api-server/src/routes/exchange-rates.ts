import { Router } from "express";
import { db } from "@workspace/db";
import { exchangeRatesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth";
import { logger } from "../lib/logger";

const router = Router();
const admin = [requireAuth, requireRole("admin")];

const DEFAULT_RATES: Record<string, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  EGP: 48.5,
  SAR: 3.75,
  AED: 3.67,
  CAD: 1.36,
  AUD: 1.53,
  JPY: 149.5,
  CNY: 7.24,
  INR: 83.5,
  BRL: 4.97,
  MXN: 17.2,
  TRY: 32.5,
  PKR: 278.5,
  NGN: 1580,
  KWD: 0.31,
  QAR: 3.64,
  OMR: 0.38,
  BHD: 0.38,
  JOD: 0.71,
  MAD: 10.0,
  TND: 3.12,
  ZAR: 18.7,
  SGD: 1.34,
  HKD: 7.82,
  KRW: 1330,
  IDR: 15700,
  THB: 35.5,
  MYR: 4.72,
  PHP: 56.5,
};

async function seedDefaultRates() {
  try {
    const existing = await db.select().from(exchangeRatesTable).limit(1);
    if (existing.length === 0) {
      await db.insert(exchangeRatesTable).values(
        Object.entries(DEFAULT_RATES).map(([currencyCode, rate]) => ({
          currencyCode,
          unitsPerUsd: rate.toString(),
        }))
      ).onConflictDoNothing();
      logger.info("Exchange rates seeded with defaults");
    }
  } catch (err) {
    logger.error({ err }, "Failed to seed exchange rates");
  }
}

seedDefaultRates();

/* GET /api/exchange-rates — public */
router.get("/exchange-rates", async (_req, res): Promise<void> => {
  const rows = await db.select().from(exchangeRatesTable);
  const rates: Record<string, number> = {};
  for (const r of rows) {
    rates[r.currencyCode] = parseFloat(r.unitsPerUsd);
  }
  if (!rates["USD"]) rates["USD"] = 1;
  res.json({ rates });
});

/* GET /api/admin/exchange-rates — admin list */
router.get("/admin/exchange-rates", ...admin, async (_req, res): Promise<void> => {
  const rows = await db.select().from(exchangeRatesTable).orderBy(exchangeRatesTable.currencyCode);
  res.json(rows.map(r => ({
    currency_code: r.currencyCode,
    units_per_usd: parseFloat(r.unitsPerUsd),
    updated_at: r.updatedAt,
  })));
});

/* PUT /api/admin/exchange-rates/:code — upsert */
router.put("/admin/exchange-rates/:code", ...admin, async (req, res): Promise<void> => {
  const code = String(req.params.code).toUpperCase();
  const { rate } = req.body as { rate: unknown };
  if (typeof rate !== "number" || rate <= 0) {
    res.status(400).json({ error: "rate must be a positive number" });
    return;
  }
  await db.insert(exchangeRatesTable)
    .values({ currencyCode: code, unitsPerUsd: rate.toString() })
    .onConflictDoUpdate({
      target: exchangeRatesTable.currencyCode,
      set: { unitsPerUsd: rate.toString(), updatedAt: new Date() },
    });
  res.json({ currency_code: code, units_per_usd: rate });
});

/* DELETE /api/admin/exchange-rates/:code */
router.delete("/admin/exchange-rates/:code", ...admin, async (req, res): Promise<void> => {
  const code = String(req.params.code).toUpperCase();
  if (code === "USD") {
    res.status(400).json({ error: "Cannot delete base currency USD" });
    return;
  }
  await db.delete(exchangeRatesTable).where(eq(exchangeRatesTable.currencyCode, code));
  res.json({ deleted: true });
});

export default router;
