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

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<LangCode>(() => {
    const stored = localStorage.getItem(STORAGE_KEY) as LangCode | null;
    return stored && stored in LANGUAGES ? stored : "en";
  });
  const [countryCode, setCountryCodeState] = useState("US");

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
  }, [lang]);

  const t = useCallback((key: string): string => {
    return T[lang]?.[key] ?? T.en[key] ?? key;
  }, [lang]);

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
