import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import { LANGUAGES, COUNTRY_LANGS, T, type LangCode } from "./i18n-data";

export type { LangCode };
export { LANGUAGES, COUNTRY_LANGS };

interface I18nCtx {
  lang: LangCode;
  setLang: (l: LangCode) => void;
  t: (key: string) => string;
  dir: "ltr" | "rtl";
  availableLangs: LangCode[];
  setCountryCode: (code: string) => void;
}

const I18nContext = createContext<I18nCtx | null>(null);

const STORAGE_KEY = "ns_lang";

/** Cache of DB overrides per language so we only fetch once per session per lang */
const dbOverridesCache: Partial<Record<LangCode, Record<string, string>>> = {};

async function fetchDbOverrides(lang: LangCode): Promise<Record<string, string>> {
  if (lang === "en") return {};
  if (dbOverridesCache[lang]) return dbOverridesCache[lang]!;
  try {
    const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
    const res = await fetch(`${BASE}/api/ui-translations?lang=${lang}`);
    if (!res.ok) return {};
    const data = await res.json();
    dbOverridesCache[lang] = data;
    return data;
  } catch {
    return {};
  }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<LangCode>(() => {
    const stored = localStorage.getItem(STORAGE_KEY) as LangCode | null;
    return stored && stored in LANGUAGES ? stored : "en";
  });
  const [countryCode, setCountryCodeState] = useState("US");
  /** Overrides keyed by lang — avoids cross-language leakage when switching */
  const [dbOverridesByLang, setDbOverridesByLang] = useState<Partial<Record<LangCode, Record<string, string>>>>({});

  const setLang = useCallback((l: LangCode) => {
    setLangState(l);
    localStorage.setItem(STORAGE_KEY, l);
  }, []);

  const setCountryCode = useCallback((code: string) => {
    setCountryCodeState(code);
    const langs = COUNTRY_LANGS[code] ?? ["en"];
    setLang(langs[0]);
  }, [setLang]);

  useEffect(() => {
    document.documentElement.dir = LANGUAGES[lang].dir;
    document.documentElement.lang = lang;
    // Guard against race: only apply result if lang hasn't changed by the time fetch resolves
    let active = true;
    fetchDbOverrides(lang).then((overrides) => {
      if (!active) return;
      setDbOverridesByLang((prev) => ({ ...prev, [lang]: overrides }));
    });
    return () => { active = false; };
  }, [lang]);

  const t = useCallback((key: string): string => {
    const overrides = dbOverridesByLang[lang];
    return overrides?.[key] ?? T[lang]?.[key] ?? T.en[key] ?? key;
  }, [lang, dbOverridesByLang]);

  const availableLangs = COUNTRY_LANGS[countryCode] ?? ["en"];

  return (
    <I18nContext.Provider
      value={{ lang, setLang, t, dir: LANGUAGES[lang].dir, availableLangs, setCountryCode }}
    >
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside <LanguageProvider>");
  return ctx;
}
