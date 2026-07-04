import { useState } from "react";
import { Link } from "wouter";
import { useListB2bVendors, getListB2bVendorsQueryKey, useGetB2bModuleStatus, getGetB2bModuleStatusQueryKey } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Building2, BadgeCheck, Search, MapPin, ArrowRight } from "lucide-react";

const FLAG: Record<string, string> = {
  US: "🇺🇸", NG: "🇳🇬", IT: "🇮🇹", MX: "🇲🇽", AE: "🇦🇪", CN: "🇨🇳", SN: "🇸🇳", RU: "🇷🇺",
  IN: "🇮🇳", FR: "🇫🇷", GH: "🇬🇭", AR: "🇦🇷", JP: "🇯🇵", EG: "🇪🇬", KE: "🇰🇪", MA: "🇲🇦",
  DE: "🇩🇪", AU: "🇦🇺", SG: "🇸🇬", GB: "🇬🇧", CA: "🇨🇦",
};

export default function B2bVendors() {
  const [search, setSearch] = useState("");

  const { data: b2bStatus } = useGetB2bModuleStatus({
    query: { staleTime: 60_000, queryKey: getGetB2bModuleStatusQueryKey() },
  });
  const b2bEnabled = b2bStatus?.enabled ?? true;

  const { data, isLoading } = useListB2bVendors(
    { limit: 50 },
    { query: { staleTime: 60_000, enabled: b2bEnabled, queryKey: getListB2bVendorsQueryKey({ limit: 50 }) } }
  );

  const vendors = data?.vendors ?? [];
  const filtered = vendors.filter(
    (v) =>
      !search ||
      v.company_name.toLowerCase().includes(search.toLowerCase()) ||
      (v.company_description ?? "").toLowerCase().includes(search.toLowerCase()) ||
      (v.industry ?? "").toLowerCase().includes(search.toLowerCase())
  );

  if (!b2bEnabled) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-gray-500">
        <Building2 className="w-10 h-10 mx-auto mb-3 text-gray-300" />
        The B2B module is currently disabled.
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-8">
      <div className="text-center space-y-3">
        <h1 className="text-3xl font-bold flex items-center justify-center gap-2">
          <Building2 className="w-7 h-7 text-blue-500" /> B2B Vendors
        </h1>
        <p className="text-muted-foreground max-w-xl mx-auto">
          Verified wholesale suppliers offering bulk pricing — {data?.total ?? "…"} vendors.
        </p>
        <div className="relative max-w-sm mx-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search vendors, industries…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
              <Skeleton className="h-28 w-full rounded-none" />
              <div className="p-4 space-y-2">
                <Skeleton className="w-14 h-14 rounded-xl -mt-9 mb-2" />
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-3 w-1/2" />
                <Skeleton className="h-3 w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400">No vendors match your search.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {filtered.map((v) => (
            <Link
              key={v.id}
              href={`/b2b-vendors/${v.id}`}
              className="group block bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg hover:border-blue-200 transition-all overflow-hidden"
            >
              <div className="relative h-28 bg-gradient-to-br from-blue-500 to-indigo-600 overflow-hidden">
                {v.banner_url && <img src={v.banner_url} alt="" className="w-full h-full object-cover" />}
                {v.verified && (
                  <div className="absolute top-2 right-2 bg-white/90 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                    <BadgeCheck className="w-3 h-3" /> Verified B2B
                  </div>
                )}
              </div>
              <div className="px-4 pb-4">
                <div className="-mt-8 mb-2 relative z-10">
                  <div className="w-16 h-16 rounded-xl border-2 border-white shadow overflow-hidden bg-blue-50 flex items-center justify-center">
                    {v.logo_url ? (
                      <img src={v.logo_url} alt={v.company_name} className="w-full h-full object-cover" />
                    ) : (
                      <Building2 className="w-7 h-7 text-blue-400" />
                    )}
                  </div>
                </div>
                <h3 className="font-semibold text-gray-800 group-hover:text-blue-600 transition-colors truncate">
                  {v.company_name}
                </h3>
                {v.industry && <p className="text-xs text-blue-500 font-medium mt-0.5">{v.industry}</p>}
                {v.company_description && (
                  <p className="text-xs text-gray-400 mt-1.5 line-clamp-2">{v.company_description}</p>
                )}
                <div className="flex items-center justify-between mt-3">
                  {v.country_code ? (
                    <span className="text-xs text-gray-500 flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> {FLAG[v.country_code] ?? ""} {v.country_code}
                    </span>
                  ) : <span />}
                  <span className="text-xs text-blue-500 font-medium flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    View products <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
