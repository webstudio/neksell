import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

export interface CountryOption {
  code: string;
  name: string;
  currency: string;
  currency_symbol: string;
  language_code: string;
  flag_emoji: string | null;
}

interface CurrencyCtx {
  currency: string;
  symbol: string;
  countryCode: string;
  countryName: string;
  countries: CountryOption[];
  detected: boolean;
  rates: Record<string, number>;
  setCountry: (c: CountryOption) => void;
  /** Convert `amount` (in `fromCurrency`) to the user's selected currency */
  convert: (amount: number, fromCurrency?: string) => number;
  /** Format `amount` (in `fromCurrency`) as a localised currency string */
  format: (amount: number, fromCurrency?: string) => string;
}

const CurrencyContext = createContext<CurrencyCtx | null>(null);

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
const STORAGE_KEY = "ns_country";

const FALLBACK: CountryOption = {
  code: "US",
  name: "United States",
  currency: "USD",
  currency_symbol: "$",
  language_code: "en",
  flag_emoji: "🇺🇸",
};

async function fetchCountries(): Promise<CountryOption[]> {
  const res = await fetch(`${BASE}/api/countries`);
  const data: { countries: CountryOption[] } = await res.json();
  return data.countries;
}

async function fetchRates(): Promise<Record<string, number>> {
  const res = await fetch(`${BASE}/api/exchange-rates`);
  const data: { rates: Record<string, number> } = await res.json();
  return data.rates ?? {};
}

function convertAmount(
  amount: number,
  fromCurrency: string,
  toCurrency: string,
  rates: Record<string, number>
): number {
  if (fromCurrency === toCurrency) return amount;
  const fromRate = rates[fromCurrency] ?? 1; // units of fromCurrency per 1 USD
  const toRate = rates[toCurrency] ?? 1;     // units of toCurrency per 1 USD
  // amount (fromCurrency) → USD → toCurrency
  const usd = amount / fromRate;
  return usd * toRate;
}

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [country, setCountryState] = useState<CountryOption>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : FALLBACK;
    } catch {
      return FALLBACK;
    }
  });
  const [detected, setDetected] = useState(false);

  const { data: countries = [] } = useQuery<CountryOption[]>({
    queryKey: ["countries"],
    queryFn: fetchCountries,
    staleTime: 30_000,
  });

  const { data: rates = { USD: 1 } } = useQuery<Record<string, number>>({
    queryKey: ["exchange-rates"],
    queryFn: fetchRates,
    staleTime: 5 * 60_000, // 5 minutes
  });

  // Auto-detect only if user has no stored preference
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return;
    fetch(`${BASE}/api/geo/detect`)
      .then((r) => r.json())
      .then(
        (data: {
          country_code: string;
          country_name: string;
          currency: string;
          currency_symbol: string;
          language_code: string;
          detected: boolean;
        }) => {
          if (data.detected) {
            const detected: CountryOption = {
              code: data.country_code,
              name: data.country_name,
              currency: data.currency,
              currency_symbol: data.currency_symbol,
              language_code: data.language_code,
              flag_emoji: null,
            };
            setCountryState(detected);
            setDetected(true);
          }
        }
      )
      .catch(() => {});
  }, []);

  const setCountry = useCallback((c: CountryOption) => {
    setCountryState(c);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(c));
  }, []);

  const convert = useCallback(
    (amount: number, fromCurrency = "USD") =>
      convertAmount(amount, fromCurrency, country.currency, rates),
    [country.currency, rates]
  );

  const format = useCallback(
    (amount: number, fromCurrency = "USD") => {
      const converted = convertAmount(amount, fromCurrency, country.currency, rates);
      try {
        return new Intl.NumberFormat(country.language_code, {
          style: "currency",
          currency: country.currency,
          minimumFractionDigits: 0,
          maximumFractionDigits: 2,
        }).format(converted);
      } catch {
        return `${country.currency_symbol}${converted.toFixed(2)}`;
      }
    },
    [country, rates]
  );

  return (
    <CurrencyContext.Provider
      value={{
        currency: country.currency,
        symbol: country.currency_symbol,
        countryCode: country.code,
        countryName: country.name,
        countries,
        detected,
        rates,
        setCountry,
        convert,
        format,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error("useCurrency must be used inside <CurrencyProvider>");
  return ctx;
}
