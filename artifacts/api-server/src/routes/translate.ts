import { Router } from "express";
import { requireAuth, requireRole } from "../middlewares/auth";

const router = Router();
const admin = [requireAuth, requireRole("admin")] as const;

/**
 * DeepL target-language code mapping.
 * DeepL free keys end with ":fx"; pro keys do not.
 * Urdu (ur) is not officially listed by DeepL – the request is attempted
 * anyway so that if DeepL adds support later it works automatically.
 */
const DEEPL_LANG_MAP: Record<string, string> = {
  ar: "AR",
  id: "ID",
  zh: "ZH",
  ur: "UR",
};

/**
 * GET /admin/translate/status
 * Returns whether a translation API key is configured.
 * The frontend uses this to show/hide auto-translate buttons.
 */
router.get("/admin/translate/status", ...admin, (_req, res): void => {
  const configured = Boolean(process.env.DEEPL_API_KEY?.trim());
  res.json({ configured });
});

/**
 * POST /admin/translate
 * Body: { texts: string[], targetLang: "ar" | "id" | "zh" | "ur" }
 * Returns: { translations: string[] }  (same length as texts)
 *
 * Translates from English using the DeepL API.
 * Batches requests to stay within DeepL's 50-text-per-call limit.
 * Returns 503 with code "NO_API_KEY" when DEEPL_API_KEY is not set.
 */
router.post("/admin/translate", ...admin, async (req, res): Promise<void> => {
  const { texts, targetLang } = req.body as { texts: string[]; targetLang: string };

  if (!texts || !Array.isArray(texts) || texts.length === 0) {
    res.status(400).json({ error: "texts array required" });
    return;
  }
  if (!targetLang) {
    res.status(400).json({ error: "targetLang required" });
    return;
  }

  const apiKey = process.env.DEEPL_API_KEY?.trim();
  if (!apiKey) {
    res.status(503).json({
      error: "Translation API not configured. Add DEEPL_API_KEY to your environment secrets.",
      code: "NO_API_KEY",
    });
    return;
  }

  const deeplLang = DEEPL_LANG_MAP[targetLang.toLowerCase()];
  if (!deeplLang) {
    res.status(400).json({ error: `Unsupported target language: ${targetLang}` });
    return;
  }

  // DeepL free keys end with ":fx"
  const baseUrl = apiKey.endsWith(":fx")
    ? "https://api-free.deepl.com/v2/translate"
    : "https://api.deepl.com/v2/translate";

  const BATCH_SIZE = 50;
  const results: string[] = [];

  try {
    for (let i = 0; i < texts.length; i += BATCH_SIZE) {
      const batch = texts.slice(i, i + BATCH_SIZE);

      const response = await fetch(baseUrl, {
        method: "POST",
        headers: {
          Authorization: `DeepL-Auth-Key ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: batch,
          target_lang: deeplLang,
          source_lang: "EN",
        }),
      });

      if (!response.ok) {
        const errText = await response.text().catch(() => `HTTP ${response.status}`);
        res.status(502).json({
          error: `Translation API error (${response.status})`,
          details: errText,
        });
        return;
      }

      const data = (await response.json()) as { translations: { text: string }[] };
      results.push(...data.translations.map((t) => t.text));
    }

    res.json({ translations: results });
  } catch (err: any) {
    res.status(502).json({ error: `Failed to reach translation API: ${err.message}` });
  }
});

export default router;
