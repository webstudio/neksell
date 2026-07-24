import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { I18nManager } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { T, LANGUAGES, type LangCode } from "./i18n-data";

const STORAGE_KEY = "neksell_lang";

interface I18nContextValue {
  lang: LangCode;
  setLang: (code: LangCode) => Promise<void>;
  t: (key: string, fallback?: string) => string;
  isRTL: boolean;
}

const I18nContext = createContext<I18nContextValue>({
  lang: "en",
  setLang: async () => {},
  t: (key) => key,
  isRTL: false,
});

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<LangCode>("en");

  // Load persisted language on mount
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((stored) => {
      if (stored && stored in LANGUAGES) {
        const code = stored as LangCode;
        setLangState(code);
        const rtl = LANGUAGES[code].dir === "rtl";
        I18nManager.allowRTL(true);
        I18nManager.forceRTL(rtl);
      }
    });
  }, []);

  const setLang = useCallback(async (code: LangCode) => {
    await AsyncStorage.setItem(STORAGE_KEY, code);
    setLangState(code);
    const rtl = LANGUAGES[code].dir === "rtl";
    I18nManager.allowRTL(true);
    I18nManager.forceRTL(rtl);
  }, []);

  const t = useCallback(
    (key: string, fallback?: string): string => {
      const dict = T[lang];
      if (dict && key in dict) return dict[key];
      // Fallback to English
      const enDict = T["en"];
      if (enDict && key in enDict) return enDict[key];
      return fallback ?? key;
    },
    [lang],
  );

  const isRTL = LANGUAGES[lang].dir === "rtl";

  return (
    <I18nContext.Provider value={{ lang, setLang, t, isRTL }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  return useContext(I18nContext);
}
