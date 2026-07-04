import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Star, ShieldCheck, MapPin, Package, Search, Loader2 } from "lucide-react";
import { useState } from "react";
import { useI18n } from "@/lib/i18n";

const BASE = (import.meta as any).env.BASE_URL?.replace(/\/$/, "") ?? "";

interface Seller {
  id: number;
  user_id: number;
  business_name: string | null;
  business_description: string | null;
  logo_url: string | null;
  banner_url: string | null;
  country_code: string | null;
  rating: number | null;
  review_count: number | null;
  total_sales: number | null;
  total_products: number | null;
  verified: boolean;
  is_featured: boolean;
  business_type: string | null;
}

const FLAG: Record<string, string> = {
  US:"🇺🇸",NG:"🇳🇬",IT:"🇮🇹",MX:"🇲🇽",AE:"🇦🇪",CN:"🇨🇳",SN:"🇸🇳",RU:"🇷🇺",
  IN:"🇮🇳",FR:"🇫🇷",GH:"🇬🇭",AR:"🇦🇷",JP:"🇯🇵",EG:"🇪🇬",KE:"🇰🇪",MA:"🇲🇦",
};

function Stars({ rating }: { rating: number }) {
  return (
    <span className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`w-3.5 h-3.5 ${i < Math.round(rating) ? "fill-amber-400 text-amber-400" : "text-gray-200"}`}
        />
      ))}
      <span className="ml-1 text-sm font-medium text-gray-700">{Number(rating).toFixed(1)}</span>
    </span>
  );
}

export default function Sellers() {
  const [search, setSearch] = useState("");
  const { t } = useI18n();

  const { data, isLoading } = useQuery<{ sellers: Seller[]; total: number }>({
    queryKey: ["sellers-public"],
    queryFn: () =>
      fetch(`${BASE}/api/sellers?limit=100`)
        .then(r => r.json()),
  });

  const sellers = data?.sellers ?? [];
  const filtered = sellers.filter(s =>
    !search ||
    (s.business_name ?? "").toLowerCase().includes(search.toLowerCase()) ||
    (s.business_description ?? "").toLowerCase().includes(search.toLowerCase()) ||
    (s.country_code ?? "").toLowerCase().includes(search.toLowerCase())
  );
  const featured = filtered.filter(s => s.is_featured);
  const rest     = filtered.filter(s => !s.is_featured);

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-10">
      {/* Hero */}
      <div className="text-center space-y-3">
        <h1 className="text-3xl font-bold">{t("top_sellers")}</h1>
        <p className="text-muted-foreground max-w-xl mx-auto">
          {t("top_sellers_sub")} — {data?.total ?? "…"} {t("verified").toLowerCase()}.
        </p>
        <div className="relative max-w-sm mx-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder={t("search_sellers")}
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      {isLoading && (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
        </div>
      )}

      {/* Featured sellers */}
      {featured.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Star className="w-5 h-5 fill-amber-400 text-amber-400" /> {t("featured_prod")}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {featured.map(s => <SellerCard key={s.id} seller={s} featured t={t} />)}
          </div>
        </section>
      )}

      {/* All sellers */}
      {rest.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">{t("all_sellers")}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {rest.map(s => <SellerCard key={s.id} seller={s} t={t} />)}
          </div>
        </section>
      )}

      {!isLoading && filtered.length === 0 && (
        <div className="text-center py-20 text-muted-foreground">{t("no_sellers")}</div>
      )}
    </div>
  );
}

function SellerCard({ seller: s, featured = false, t }: { seller: Seller; featured?: boolean; t: (k: string) => string }) {
  const name = s.business_name ?? "Seller";
  const avatar = s.logo_url;

  return (
    <Link href={`/sellers/${s.id}`}>
      <div className="group rounded-2xl overflow-hidden border border-border bg-white shadow-sm hover:shadow-md transition-all cursor-pointer">
        {/* Banner */}
        <div className="relative h-28 bg-gradient-to-br from-orange-400 to-orange-600 overflow-hidden">
          {s.banner_url && (
            <img src={s.banner_url} alt="" className="w-full h-full object-cover" />
          )}
          {featured && (
            <div className="absolute top-2 right-2">
              <Badge className="bg-amber-400 text-amber-900 text-[10px] font-bold px-1.5 py-0.5 flex items-center gap-1">
                <Star className="w-2.5 h-2.5 fill-amber-900" /> FEATURED
              </Badge>
            </div>
          )}
        </div>

        <div className="px-4 pb-4">
          {/* Avatar overlapping banner */}
          <div className="-mt-8 mb-3 flex items-end justify-between">
            <div className="w-16 h-16 rounded-xl border-2 border-white shadow overflow-hidden bg-gray-100 shrink-0">
              {avatar
                ? <img src={avatar} alt={name} className="w-full h-full object-cover" />
                : <div className="w-full h-full flex items-center justify-center text-2xl font-bold text-orange-500">
                    {name.charAt(0)}
                  </div>
              }
            </div>
            <div className="text-right text-xs text-muted-foreground">
              {s.verified && (
                <div className="flex items-center justify-end gap-1 text-green-600 font-medium">
                  <ShieldCheck className="w-3.5 h-3.5" /> {t("verified")}
                </div>
              )}
              {s.country_code && (
                <div className="flex items-center justify-end gap-1">
                  <MapPin className="w-3 h-3" />
                  {FLAG[s.country_code] ?? "🌍"} {s.country_code}
                </div>
              )}
            </div>
          </div>

          <h3 className="font-semibold text-base leading-tight group-hover:text-orange-600 transition-colors">
            {name}
          </h3>
          <p className="text-xs text-muted-foreground mt-1 line-clamp-2 leading-relaxed">
            {s.business_description ?? ""}
          </p>

          <div className="mt-3 flex items-center justify-between gap-2">
            <Stars rating={Number(s.rating ?? 0)} />
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Package className="w-3 h-3" />
              {(s.total_products ?? 0).toLocaleString()} {t("products")}
            </div>
          </div>

          <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
            <span>{(s.total_sales ?? 0).toLocaleString()} {t("sales")}</span>
            <span>·</span>
            <span>{(s.review_count ?? 0)} {t("reviews")}</span>
            {s.business_type && (
              <>
                <span>·</span>
                <span className="capitalize">{s.business_type}</span>
              </>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
