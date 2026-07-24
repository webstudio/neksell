import { useState } from "react";
import { Link, useLocation } from "wouter";
import { ShoppingCart, User, Search, ChevronDown, Globe } from "lucide-react";
import { useAuth } from "../lib/auth";
import { useGetCart, getGetCartQueryKey, useNewsletterSubscribe } from "@workspace/api-client-react";
import { useI18n, LANGUAGES, COUNTRY_LANGS, type LangCode } from "../lib/i18n";
import { useCurrency } from "../lib/currency";
import { useQuery } from "@tanstack/react-query";

type Branding = {
  site_name: string;
  logo_type: string;
  logo_text: string | null;
  logo_image_url: string | null;
  footer_logo_image_url: string | null;
};

function useBranding() {
  return useQuery<Branding>({
    queryKey: ["settings/branding"],
    queryFn: () => fetch("/api/settings/branding").then((r) => r.json()),
    staleTime: 60_000,
  });
}

function NewsletterForm() {
  const { t } = useI18n();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "success" | "error" | "already">("idle");

  const { mutate, isPending } = useNewsletterSubscribe({
    mutation: {
      onSuccess: () => { setStatus("success"); setEmail(""); },
      onError: (err: unknown) => {
        const code = (err as { response?: { status?: number } })?.response?.status;
        setStatus(code === 409 ? "already" : "error");
      },
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setStatus("idle");
    mutate({ data: { email } });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col w-full sm:w-auto gap-2">
      <div className="flex gap-2">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={t("footer_email_ph")}
          disabled={isPending}
          className="flex-1 sm:w-64 px-4 py-2.5 rounded-lg text-sm text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-white/50 disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={isPending || !email}
          className="px-5 py-2.5 bg-white text-orange-500 font-semibold text-sm rounded-lg hover:bg-orange-50 transition-colors shrink-0 disabled:opacity-60"
        >
          {isPending ? "..." : t("footer_subscribe")}
        </button>
      </div>
      {status === "success" && (
        <p className="text-white text-xs font-medium">✓ {t("newsletter_success")}</p>
      )}
      {status === "already" && (
        <p className="text-orange-100 text-xs">{t("newsletter_already")}</p>
      )}
      {status === "error" && (
        <p className="text-red-200 text-xs">{t("newsletter_error")}</p>
      )}
    </form>
  );
}

export const Layout = ({ children }: { children: React.ReactNode }) => {
  const { user, logout } = useAuth();
  const { t, lang, setLang, availableLangs, setCountryCode } = useI18n();
  const { data: branding, isLoading: brandingLoading } = useBranding();
  const { countryCode, countryName, countries, setCountry: setCurrencyCountry } = useCurrency();
  const [location, navigate] = useLocation();
  const [search, setSearch] = useState("");
  const [countryOpen, setCountryOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const { data: cart } = useGetCart({ query: { enabled: !!user, queryKey: getGetCartQueryKey() } });
  const cartCount =
    cart && Array.isArray((cart as any).items)
      ? (cart as any).items.reduce((s: number, i: any) => s + (i.quantity ?? 1), 0)
      : 0;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/products${search ? `?q=${encodeURIComponent(search)}` : ""}`);
  };

  const closeAll = () => {
    setCountryOpen(false);
    setLangOpen(false);
    setUserMenuOpen(false);
  };

  const navLinks = [
    { key: "nav_shop",     href: "/products" },
    { key: "nav_featured", href: "/products?featured=true" },
    { key: "nav_trending", href: "/products?sort=popular" },
    { key: "nav_sellers",  href: "/sellers" },
  ];

  const isRtl = LANGUAGES[lang].dir === "rtl";

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col" dir={LANGUAGES[lang].dir}>
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-4 h-16">
            {/* Logo */}
            <Link href="/" className="shrink-0 flex items-center">
              {brandingLoading ? (
                <span className="h-9 w-28 inline-block" aria-hidden="true" />
              ) : branding?.logo_type === "image" && branding.logo_image_url ? (
                <img
                  src={branding.logo_image_url}
                  alt={branding.site_name ?? "Logo"}
                  className="h-9 w-auto object-contain"
                />
              ) : (
                <span className="text-2xl font-extrabold text-orange-500 tracking-tight">
                  {branding?.logo_text || branding?.site_name || "NekSell"}
                </span>
              )}
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-1 ml-2">
              {navLinks.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="px-3 py-1.5 text-sm font-medium text-gray-600 hover:text-orange-500 rounded-md transition-colors"
                >
                  {t(l.key)}
                </Link>
              ))}
            </nav>

            {/* Search */}
            <form onSubmit={handleSearch} className="flex-1 max-w-md hidden sm:flex">
              <div className="relative w-full">
                <Search className={`absolute ${isRtl ? "right-3" : "left-3"} top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none`} />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t("search_ph")}
                  className={`w-full ${isRtl ? "pr-9 pl-4" : "pl-9 pr-4"} py-2 text-sm bg-gray-50 border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-orange-300 focus:border-transparent transition`}
                />
              </div>
            </form>

            <div className="flex items-center gap-2 ml-auto">
              {/* Country selector */}
              <div className="relative hidden sm:block">
                <button
                  onClick={() => { setCountryOpen(!countryOpen); setLangOpen(false); setUserMenuOpen(false); }}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border border-gray-200 text-sm font-medium text-gray-700 hover:border-orange-300 transition-colors bg-white"
                >
                  <span>{countries.find(c => c.code === countryCode)?.flag_emoji ?? "🌍"}</span>
                  <span className="hidden lg:inline">{countryCode}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
                </button>
                {countryOpen && (
                  <div className={`absolute ${isRtl ? "left-0" : "right-0"} top-full mt-1 bg-white border border-gray-100 rounded-xl shadow-lg py-1 w-52 z-50 max-h-72 overflow-y-auto`}>
                    {(countries.length ? countries : []).map((c) => {
                      const primaryLang = COUNTRY_LANGS[c.code]?.[0] ?? c.language_code ?? "en";
                      const langInfo = LANGUAGES[primaryLang as LangCode];
                      return (
                        <button
                          key={c.code}
                          onClick={() => {
                            setCurrencyCountry(c);
                            setCountryCode(c.code);
                            setCountryOpen(false);
                          }}
                          className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-500 ${countryCode === c.code ? "bg-orange-50 text-orange-500" : ""}`}
                        >
                          <span className="flex items-center gap-2">
                            <span className="text-base">{c.flag_emoji ?? "🌍"}</span>
                            <span>{c.name}</span>
                          </span>
                          <span className="text-[11px] font-semibold text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded-full">
                            {langInfo?.short ?? c.currency}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Language switcher — only shown when multiple langs available */}
              {availableLangs.length > 1 && (
                <div className="relative hidden sm:block">
                  <button
                    onClick={() => { setLangOpen(!langOpen); setCountryOpen(false); setUserMenuOpen(false); }}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-gray-200 text-sm font-medium text-gray-700 hover:border-orange-300 transition-colors bg-white"
                  >
                    <Globe className="w-3.5 h-3.5 text-gray-400" />
                    <span className="font-semibold text-orange-500">{LANGUAGES[lang].short}</span>
                    <ChevronDown className="w-3 h-3 text-gray-400" />
                  </button>
                  {langOpen && (
                    <div className={`absolute ${isRtl ? "left-0" : "right-0"} top-full mt-1 bg-white border border-gray-100 rounded-xl shadow-lg py-1 w-44 z-50`}>
                      {availableLangs.map((code) => {
                        const info = LANGUAGES[code];
                        return (
                          <button
                            key={code}
                            onClick={() => { setLang(code); setLangOpen(false); }}
                            className={`w-full flex items-center justify-between px-3 py-2.5 text-sm hover:bg-orange-50 hover:text-orange-500 ${lang === code ? "text-orange-500 font-semibold bg-orange-50" : "text-gray-700"}`}
                          >
                            <span>{info.name}</span>
                            <span className="text-[11px] font-bold text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded-full">{info.short}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* User */}
              {user ? (
                <div className="relative">
                  <button
                    onClick={() => { setUserMenuOpen(!userMenuOpen); closeAll(); setUserMenuOpen(true); }}
                    className="w-8 h-8 rounded-full bg-orange-500 text-white flex items-center justify-center text-sm font-bold hover:bg-orange-600 transition-colors"
                  >
                    {user.name?.charAt(0).toUpperCase() ?? "U"}
                  </button>
                  {userMenuOpen && (
                    <div className={`absolute ${isRtl ? "left-0" : "right-0"} top-full mt-1 bg-white border border-gray-100 rounded-xl shadow-lg py-1 w-48 z-50`}>
                      <div className="px-3 py-2 border-b border-gray-50">
                        <p className="text-xs font-semibold text-gray-800 truncate">{user.name}</p>
                        <p className="text-xs text-gray-400 truncate">{user.email}</p>
                      </div>
                      <Link href="/profile" onClick={() => setUserMenuOpen(false)} className="block px-3 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-500">{t("profile")}</Link>
                      <Link href="/orders" onClick={() => setUserMenuOpen(false)} className="block px-3 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-500">{t("my_orders")}</Link>
                      <Link href="/wishlist" onClick={() => setUserMenuOpen(false)} className="block px-3 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-500">{t("wishlist")}</Link>
                      {user.role === "seller" && (
                        <>
                          <Link href="/seller/dashboard" onClick={() => setUserMenuOpen(false)} className="block px-3 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-500">{t("seller_dash")}</Link>
                          <Link href="/seller/storefront" onClick={() => setUserMenuOpen(false)} className="block px-3 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-500">{t("my_store")}</Link>
                          <Link href="/seller/ads" onClick={() => setUserMenuOpen(false)} className="block px-3 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-500">📢 {t("advertise")}</Link>
                        </>
                      )}
                      {user.role === "admin" && (
                        <Link href="/admin/dashboard" onClick={() => setUserMenuOpen(false)} className="block px-3 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-500">{t("admin_panel")}</Link>
                      )}
                      {user.role === "affiliate" && (
                        <>
                          <Link href="/affiliate/dashboard" onClick={() => setUserMenuOpen(false)} className="block px-3 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-500">{t("affiliate_dash")}</Link>
                          <Link href="/advertise" onClick={() => setUserMenuOpen(false)} className="block px-3 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-500">📢 {t("advertise")}</Link>
                        </>
                      )}
                      {user.role === "buyer" || user.role === "customer" || (!["seller","admin","affiliate"].includes(user.role ?? "")) ? (
                        <Link href="/advertise" onClick={() => setUserMenuOpen(false)} className="block px-3 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-500">📢 {t("advertise")}</Link>
                      ) : null}
                      <div className="border-t border-gray-50 mt-1">
                        <button onClick={() => { logout(); setUserMenuOpen(false); }} className="w-full text-left px-3 py-2 text-sm text-red-500 hover:bg-red-50">{t("logout")}</button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <Link href="/login" className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-gray-600 hover:text-orange-500 transition-colors">
                  <User className="w-4 h-4" />
                  <span className="hidden sm:inline">{t("login")}</span>
                </Link>
              )}

              {/* Cart */}
              <Link href="/cart" className="relative p-1.5 text-gray-600 hover:text-orange-500 transition-colors">
                <ShoppingCart className="w-5 h-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-orange-500 text-white text-[10px] font-bold flex items-center justify-center">
                    {cartCount > 9 ? "9+" : cartCount}
                  </span>
                )}
              </Link>

              {/* Mobile menu toggle */}
              <button
                aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileMenuOpen}
                className="md:hidden relative w-9 h-9 flex items-center justify-center rounded-full text-gray-600 hover:text-orange-500 hover:bg-orange-50 active:scale-90 transition-all duration-200"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                <span className="relative w-4.5 h-3.5 flex flex-col justify-between">
                  <span
                    className={`block h-0.5 w-full bg-current rounded-full transition-all duration-300 ease-out origin-center ${
                      mobileMenuOpen ? "rotate-45 translate-y-[7px]" : ""
                    }`}
                  />
                  <span
                    className={`block h-0.5 w-full bg-current rounded-full transition-all duration-200 ease-out ${
                      mobileMenuOpen ? "opacity-0 scale-x-0" : "opacity-100 scale-x-100"
                    }`}
                  />
                  <span
                    className={`block h-0.5 w-full bg-current rounded-full transition-all duration-300 ease-out origin-center ${
                      mobileMenuOpen ? "-rotate-45 -translate-y-[7px]" : ""
                    }`}
                  />
                </span>
              </button>
            </div>
          </div>

          {/* Mobile search */}
          <div className="sm:hidden pb-3">
            <form onSubmit={handleSearch}>
              <div className="relative">
                <Search className={`absolute ${isRtl ? "right-3" : "left-3"} top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400`} />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t("search_ph")}
                  className={`w-full ${isRtl ? "pr-9 pl-4" : "pl-9 pr-4"} py-2 text-sm bg-gray-50 border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-orange-300`}
                />
              </div>
            </form>
          </div>

          {/* Mobile nav */}
          {mobileMenuOpen && (
            <div className="md:hidden border-t border-gray-100 py-3 space-y-1">
              {navLinks.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 text-sm font-medium text-gray-700 hover:text-orange-500"
                >
                  {t(l.key)}
                </Link>
              ))}
              {/* Mobile language switcher */}
              {availableLangs.length > 1 && (
                <div className="px-3 pt-2 border-t border-gray-100 mt-2">
                  <p className="text-xs text-gray-400 font-medium mb-2 uppercase tracking-wide">{t("language_label")}</p>
                  <div className="flex gap-2 flex-wrap">
                    {availableLangs.map((code) => (
                      <button
                        key={code}
                        onClick={() => { setLang(code); setMobileMenuOpen(false); }}
                        className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${lang === code ? "bg-orange-500 text-white border-orange-500" : "text-gray-600 border-gray-200 hover:border-orange-300"}`}
                      >
                        {LANGUAGES[code].name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Main */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 mt-auto" dir={LANGUAGES[lang].dir}>
        {/* Top strip — newsletter */}
        <div className="bg-orange-500">
          <div className="container mx-auto px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <p className="text-white font-bold text-lg leading-tight">{t("footer_newsletter")}</p>
              <p className="text-orange-100 text-sm">{t("footer_newsletter_desc")}</p>
            </div>
            <NewsletterForm />
          </div>
        </div>

        {/* Main columns */}
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">

            {/* Brand */}
            <div className="col-span-2 md:col-span-4 lg:col-span-1">
              <Link href="/" className="inline-block mb-4">
                {brandingLoading ? (
                  <span className="h-10 w-28 inline-block" aria-hidden="true" />
                ) : branding?.footer_logo_image_url ? (
                  <img
                    src={branding.footer_logo_image_url}
                    alt={branding.site_name ?? "Logo"}
                    className="h-10 object-contain"
                  />
                ) : branding?.logo_type === "image" && branding.logo_image_url ? (
                  <img
                    src={branding.logo_image_url}
                    alt={branding.site_name ?? "Logo"}
                    className="h-10 object-contain"
                  />
                ) : (
                  <span className="text-2xl font-extrabold text-orange-400 tracking-tight">
                    {branding?.logo_text || branding?.site_name || "NekSell"}
                  </span>
                )}
              </Link>
              <p className="text-sm text-gray-400 leading-relaxed mb-5">
                {t("footer_tagline")}
              </p>
              {/* Social links */}
              <div className="flex gap-3">
                {[
                  { label: "Facebook",  href: "#", icon: (
                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/></svg>
                  )},
                  { label: "Twitter/X", href: "#", icon: (
                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                  )},
                  { label: "Instagram", href: "#", icon: (
                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z" fill="none" stroke="currentColor" strokeWidth="2"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
                  )},
                  { label: "YouTube",   href: "#", icon: (
                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M22.54 6.42a2.78 2.78 0 00-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 00-1.95 1.96A29 29 0 001 12a29 29 0 00.46 5.58A2.78 2.78 0 003.41 19.6C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 001.95-1.95A29 29 0 0023 12a29 29 0 00-.46-5.58z"/><polygon fill="#1a1a2e" points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02"/></svg>
                  )},
                ].map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    aria-label={s.label}
                    className="w-8 h-8 rounded-full bg-gray-800 hover:bg-orange-500 flex items-center justify-center text-gray-400 hover:text-white transition-colors"
                  >
                    {s.icon}
                  </a>
                ))}
              </div>
            </div>

            {/* Shop */}
            <div>
              <p className="text-white font-semibold text-sm mb-4 uppercase tracking-wide">{t("footer_shop_section")}</p>
              <ul className="space-y-2.5 text-sm">
                {[
                  { label: t("footer_link_all_products"),  href: "/products" },
                  { label: t("footer_link_featured"),      href: "/products?featured=true" },
                  { label: t("footer_link_trending"),      href: "/products?sort=popular" },
                  { label: t("footer_link_new"),           href: "/products?sort=newest" },
                  { label: t("footer_link_bestsellers"),   href: "/products?sort=sales" },
                  { label: t("footer_link_deals"),         href: "/products?sale=true" },
                ].map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="hover:text-orange-400 transition-colors">{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Customer Service */}
            <div>
              <p className="text-white font-semibold text-sm mb-4 uppercase tracking-wide">{t("footer_customer_svc")}</p>
              <ul className="space-y-2.5 text-sm">
                {[
                  { label: t("my_orders"),        href: "/orders" },
                  { label: t("wishlist"),          href: "/wishlist" },
                  { label: t("profile"),           href: "/profile" },
                  { label: t("support_center"),    href: "/support" },
                  { label: t("footer_returns"),     href: "/support" },
                  { label: t("track_order"),       href: "/orders" },
                ].map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className="hover:text-orange-400 transition-colors">{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Sell & Earn */}
            <div>
              <p className="text-white font-semibold text-sm mb-4 uppercase tracking-wide">{t("footer_sell_earn")}</p>
              <ul className="space-y-2.5 text-sm">
                {[
                  { label: t("become_seller"),     href: "/register" },
                  { label: t("seller_dash"),       href: "/seller/dashboard" },
                  { label: t("footer_manage_products"), href: "/seller/products" },
                  { label: t("affiliate_dash"),    href: "/affiliate/dashboard" },
                  { label: t("advertise"),         href: "/advertise" },
                  { label: t("footer_promo_codes"), href: "/seller/promo-codes" },
                ].map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className="hover:text-orange-400 transition-colors">{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Company */}
            <div>
              <p className="text-white font-semibold text-sm mb-4 uppercase tracking-wide">{t("footer_company")}</p>
              <ul className="space-y-2.5 text-sm">
                {[
                  { label: t("footer_about"),   href: "/about" },
                  { label: t("footer_contact"), href: "/contact" },
                  { label: t("footer_careers"), href: "/careers" },
                  { label: t("footer_blog"),    href: "/blog" },
                ].map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className="hover:text-orange-400 transition-colors">{l.label}</Link>
                  </li>
                ))}
              </ul>

              {/* Contact */}
              <p className="text-white font-semibold text-sm mt-6 mb-3 uppercase tracking-wide">{t("footer_contact_us")}</p>
              <ul className="space-y-2 text-sm text-gray-400">
                <li className="flex items-start gap-2">
                  <svg className="w-4 h-4 mt-0.5 shrink-0 text-orange-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                  <span>support@neksell.com</span>
                </li>
                <li className="flex items-start gap-2">
                  <svg className="w-4 h-4 mt-0.5 shrink-0 text-orange-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.8 19.79 19.79 0 01.07 1.18 2 2 0 012.03 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg>
                  <span>+61 415 080 102</span>
                </li>
                <li className="flex items-start gap-2">
                  <svg className="w-4 h-4 mt-0.5 shrink-0 text-orange-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
                  <span>Australia</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Payment & trust badges */}
          <div className="mt-10 pt-8 border-t border-gray-800">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div>
                <p className="text-xs text-gray-500 mb-3 uppercase tracking-wide font-medium">{t("secure_payments")}</p>
                <div className="flex items-center gap-3 flex-wrap">
                  {/* Stripe logo */}
                  <div className="px-3 py-1.5 bg-white rounded flex items-center justify-center" style={{height: 32}}>
                    <img
                      src="https://upload.wikimedia.org/wikipedia/commons/b/ba/Stripe_Logo%2C_revised_2016.svg"
                      alt="Stripe"
                      style={{height: 18, width: "auto"}}
                    />
                  </div>
                  {/* PayPal logo */}
                  <div className="px-3 py-1.5 bg-white rounded flex items-center justify-center" style={{height: 32}}>
                    <svg viewBox="0 0 101 32" height="18" xmlns="http://www.w3.org/2000/svg" aria-label="PayPal">
                      <path d="M 12.237 2.8 L 4.437 2.8 C 3.937 2.8 3.437 3.2 3.337 3.7 L 0.237 23.7 C 0.137 24.1 0.437 24.4 0.837 24.4 L 4.537 24.4 C 5.037 24.4 5.537 24 5.637 23.5 L 6.437 18.1 C 6.537 17.6 6.937 17.2 7.537 17.2 L 9.837 17.2 C 14.537 17.2 17.337 14.9 18.037 10.4 C 18.337 8.4 18.037 6.8 17.137 5.7 C 16.137 4.4 14.437 2.8 12.237 2.8 Z M 13.137 10.6 C 12.737 13.3 10.637 13.3 8.637 13.3 L 7.437 13.3 L 8.237 8.2 C 8.237 7.9 8.537 7.7 8.837 7.7 L 9.337 7.7 C 10.737 7.7 12.037 7.7 12.737 8.5 C 13.137 9 13.337 9.7 13.137 10.6 Z" fill="#003087"/>
                      <path d="M 35.437 10.5 L 31.737 10.5 C 31.437 10.5 31.137 10.7 31.137 11 L 30.937 12.1 L 30.637 11.7 C 29.737 10.4 27.837 10 25.937 10 C 21.637 10 17.937 13.3 17.237 17.9 C 16.837 20.2 17.337 22.4 18.637 23.9 C 19.837 25.3 21.537 25.9 23.537 25.9 C 27.037 25.9 28.937 23.7 28.937 23.7 L 28.737 24.8 C 28.637 25.2 28.937 25.6 29.337 25.6 L 32.737 25.6 C 33.237 25.6 33.737 25.2 33.837 24.7 L 35.937 11.2 C 36.037 10.9 35.737 10.5 35.437 10.5 Z M 29.937 18.1 C 29.537 20.3 27.837 21.8 25.637 21.8 C 24.537 21.8 23.637 21.4 23.037 20.8 C 22.437 20.1 22.237 19.2 22.437 18.1 C 22.837 15.9 24.537 14.4 26.737 14.4 C 27.837 14.4 28.737 14.8 29.337 15.5 C 29.937 16.2 30.137 17.1 29.937 18.1 Z" fill="#003087"/>
                      <path d="M 55.337 10.5 L 51.637 10.5 C 51.237 10.5 50.937 10.7 50.737 11 L 45.537 18.8 L 43.337 11.3 C 43.137 10.8 42.737 10.5 42.237 10.5 L 38.637 10.5 C 38.237 10.5 37.837 10.9 38.037 11.4 L 42.237 24.2 L 38.237 29.9 C 37.937 30.3 38.237 30.9 38.737 30.9 L 42.437 30.9 C 42.837 30.9 43.137 30.7 43.337 30.4 L 55.837 11.5 C 56.137 11.1 55.837 10.5 55.337 10.5 Z" fill="#009cde"/>
                      <path d="M 67.437 2.8 L 59.637 2.8 C 59.137 2.8 58.637 3.2 58.537 3.7 L 55.437 23.7 C 55.337 24.1 55.637 24.4 56.037 24.4 L 59.937 24.4 C 60.337 24.4 60.637 24.2 60.637 23.8 L 61.537 18.1 C 61.637 17.6 62.037 17.2 62.637 17.2 L 64.937 17.2 C 69.637 17.2 72.437 14.9 73.137 10.4 C 73.437 8.4 73.137 6.8 72.237 5.7 C 71.137 4.4 69.537 2.8 67.437 2.8 Z M 68.237 10.6 C 67.837 13.3 65.737 13.3 63.737 13.3 L 62.537 13.3 L 63.337 8.2 C 63.337 7.9 63.637 7.7 63.937 7.7 L 64.437 7.7 C 65.837 7.7 67.137 7.7 67.837 8.5 C 68.237 9 68.337 9.7 68.237 10.6 Z" fill="#009cde"/>
                      <path d="M 90.537 10.5 L 86.837 10.5 C 86.537 10.5 86.237 10.7 86.237 11 L 86.037 12.1 L 85.737 11.7 C 84.837 10.4 82.937 10 81.037 10 C 76.737 10 73.037 13.3 72.337 17.9 C 71.937 20.2 72.437 22.4 73.737 23.9 C 74.937 25.3 76.637 25.9 78.637 25.9 C 82.137 25.9 84.037 23.7 84.037 23.7 L 83.837 24.8 C 83.737 25.2 84.037 25.6 84.437 25.6 L 87.837 25.6 C 88.337 25.6 88.837 25.2 88.937 24.7 L 91.037 11.2 C 91.137 10.9 90.837 10.5 90.537 10.5 Z M 85.037 18.1 C 84.637 20.3 82.937 21.8 80.737 21.8 C 79.637 21.8 78.737 21.4 78.137 20.8 C 77.537 20.1 77.337 19.2 77.537 18.1 C 77.937 15.9 79.637 14.4 81.837 14.4 C 82.937 14.4 83.837 14.8 84.437 15.5 C 85.037 16.2 85.237 17.1 85.037 18.1 Z" fill="#009cde"/>
                      <path d="M 95.337 3.3 L 92.137 23.7 C 92.037 24.1 92.337 24.4 92.737 24.4 L 95.937 24.4 C 96.437 24.4 96.937 24 97.037 23.5 L 100.237 3.5 C 100.337 3.1 100.037 2.8 99.637 2.8 L 96.037 2.8 C 95.637 2.8 95.437 3 95.337 3.3 Z" fill="#009cde"/>
                    </svg>
                  </div>
                </div>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-3 uppercase tracking-wide font-medium">{t("trusted_certified")}</p>
                <div className="flex items-center gap-3 flex-wrap">
                  {[
                    { icon: "🔒", key: "ssl_secure" },
                    { icon: "✅", key: "verified_sellers" },
                    { icon: "🛡️", key: "buyer_protection" },
                    { icon: "🚚", key: "fast_delivery" },
                  ].map((b) => (
                    <div key={b.key} className="flex items-center gap-1.5 text-xs text-gray-400">
                      <span>{b.icon}</span>
                      <span>{t(b.key)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-gray-800 bg-gray-950">
          <div className="container mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-500">
            <p>{t("footer_copy")}</p>
            <div className="flex gap-4">
              <a href="/pages/privacy-policy" className="hover:text-orange-400 transition-colors">{t("privacy_policy")}</a>
              <a href="/pages/terms-of-service" className="hover:text-orange-400 transition-colors">{t("terms_service")}</a>
              <a href="#" className="hover:text-orange-400 transition-colors">{t("cookies")}</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
