import { Router } from "express";
import { db } from "@workspace/db";
import { sql } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth";

const router = Router();

const admin = [requireAuth, requireRole("admin")] as const;

/* ── GET /ui-translations?lang=ar (public, no auth)
   Returns: { key: value } for the requested language — used by LanguageProvider at runtime.
*/
router.get("/ui-translations", async (req, res): Promise<void> => {
  const lang = String(req.query.lang ?? "");
  if (!lang) { res.json({}); return; }
  const rows = await db.execute<{ key: string; value: string }>(
    sql`SELECT key, value FROM ui_translations WHERE lang = ${lang}`
  );
  const result: Record<string, string> = {};
  for (const row of rows.rows) result[row.key] = row.value;
  res.json(result);
});

/* ── GET /admin/ui-translations
   Returns: { ar: { key: value }, id: {...}, zh: {...}, ur: {...} }
*/
router.get("/admin/ui-translations", ...admin, async (_req, res): Promise<void> => {
  const rows = await db.execute<{ lang: string; key: string; value: string }>(
    sql`SELECT lang, key, value FROM ui_translations`
  );
  const result: Record<string, Record<string, string>> = {};
  for (const row of rows.rows) {
    if (!result[row.lang]) result[row.lang] = {};
    result[row.lang][row.key] = row.value;
  }
  res.json(result);
});

/* ── PUT /admin/ui-translations
   Body: { "ar:some_key": "value", "id:other_key": "value2", ... }
   Upserts each (lang, key, value) entry.
*/
router.put("/admin/ui-translations", ...admin, async (req, res): Promise<void> => {
  const edits = req.body as Record<string, string>;
  if (!edits || typeof edits !== "object") {
    res.status(400).json({ error: "Body must be an object of lang:key -> value entries" });
    return;
  }

  const entries = Object.entries(edits).map(([langKey, value]) => {
    const colonIdx = langKey.indexOf(":");
    const lang = langKey.substring(0, colonIdx);
    const key  = langKey.substring(colonIdx + 1);
    return { lang, key, value };
  }).filter((e) => e.lang && e.key);

  if (entries.length === 0) { res.json({ ok: true, count: 0 }); return; }

  // Upsert using raw SQL (the ui_translations table has UNIQUE(lang, key))
  for (const { lang, key, value } of entries) {
    await db.execute(sql`
      INSERT INTO ui_translations (lang, key, value, updated_at)
      VALUES (${lang}, ${key}, ${value}, NOW())
      ON CONFLICT (lang, key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()
    `);
  }

  res.json({ ok: true, count: entries.length });
});

export default router;
