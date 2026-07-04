import { createContext, useContext, useEffect, useState } from "react";

export type ThemeKey = "flame" | "ocean" | "emerald" | "sunset" | "galaxy" | "neksell";

const STORAGE_KEY = "neksell-theme";

type ThemeCtx = { theme: ThemeKey; setTheme: (t: ThemeKey) => void };
const ThemeContext = createContext<ThemeCtx>({ theme: "flame", setTheme: () => {} });

export function useTheme() { return useContext(ThemeContext); }

function applyTheme(t: ThemeKey) {
  document.documentElement.setAttribute("data-theme", t);
  localStorage.setItem(STORAGE_KEY, t);
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeKey>("flame");

  useEffect(() => {
    const cached = localStorage.getItem(STORAGE_KEY) as ThemeKey | null;
    if (cached) {
      applyTheme(cached);
      setThemeState(cached);
      return;
    }
    fetch("/api/settings/theme")
      .then((r) => r.ok ? r.json() : null)
      .then((d) => {
        const t: ThemeKey = d?.theme ?? "flame";
        applyTheme(t);
        setThemeState(t);
      })
      .catch(() => {});
  }, []);

  function setTheme(t: ThemeKey) {
    applyTheme(t);
    setThemeState(t);
  }

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
