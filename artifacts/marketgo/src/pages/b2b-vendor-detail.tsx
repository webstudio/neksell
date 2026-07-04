import { Link, useParams } from "wouter";
import { useGetB2bVendor, getGetB2bVendorQueryKey } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Building2, BadgeCheck, MapPin, Package, ArrowLeft, Store, Boxes } from "lucide-react";

const FLAG: Record<string, string> = {
  US: "🇺🇸", NG: "🇳🇬", IT: "🇮🇹", MX: "🇲🇽", AE: "🇦🇪", CN: "🇨🇳", SN: "🇸🇳", RU: "🇷🇺",
  IN: "🇮🇳", FR: "🇫🇷", GH: "🇬🇭", AR: "🇦🇷", JP: "🇯🇵", EG: "🇪🇬", KE: "🇰🇪", MA: "🇲🇦",
  DE: "🇩🇪", AU: "🇦🇺", SG: "🇸🇬", GB: "🇬🇧", CA: "🇨🇦",
};

export default function B2bVendorDetail() {
  const params = useParams<{ id: string }>();
  const id = parseInt(params.id ?? "", 10);

  const { data: vendor, isLoading, isError } = useGetB2bVendor(id, {
    query: { staleTime: 60_000, enabled: Number.isInteger(id), queryKey: getGetB2bVendorQueryKey(id) },
  });

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        <Skeleton className="h-48 w-full rounded-2xl" />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="aspect-[3/3.5] w-full rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (isError || !vendor) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-gray-500">
        <Building2 className="w-10 h-10 mx-auto mb-3 text-gray-300" />
        Vendor not found.
        <div className="mt-4">
          <Link href="/b2b-vendors" className="text-blue-500 hover:underline text-sm">
            ← Back to B2B Vendors
          </Link>
        </div>
      </div>
    );
  }

  const products = vendor.products ?? [];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <Link href="/b2b-vendors" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-blue-600">
        <ArrowLeft className="w-4 h-4" /> All B2B Vendors
      </Link>

      {/* Profile header */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="relative h-40 sm:h-52 bg-gradient-to-br from-blue-500 to-indigo-600">
          {vendor.banner_url && <img src={vendor.banner_url} alt="" className="w-full h-full object-cover" />}
        </div>
        <div className="px-5 sm:px-8 pb-6">
          <div className="-mt-10 mb-3 flex flex-wrap items-end gap-4 relative z-10">
            <div className="w-24 h-24 rounded-2xl border-4 border-white shadow-md overflow-hidden bg-blue-50 flex items-center justify-center shrink-0">
              {vendor.logo_url ? (
                <img src={vendor.logo_url} alt={vendor.company_name} className="w-full h-full object-cover" />
              ) : (
                <Building2 className="w-10 h-10 text-blue-400" />
              )}
            </div>
            <div className="pb-1">
              <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2 flex-wrap">
                {vendor.company_name}
                {vendor.verified && (
                  <span className="bg-blue-50 text-blue-700 text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1">
                    <BadgeCheck className="w-3.5 h-3.5" /> Verified B2B Vendor
                  </span>
                )}
                <span className="bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5" /> B2B Order Only
                </span>
              </h1>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-sm text-gray-500">
                {vendor.industry && (
                  <span className="flex items-center gap-1"><Boxes className="w-3.5 h-3.5" /> {vendor.industry}</span>
                )}
                {vendor.country_code && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> {FLAG[vendor.country_code] ?? ""} {vendor.country_code}
                  </span>
                )}
                <span className="flex items-center gap-1"><Package className="w-3.5 h-3.5" /> {products.length} wholesale products</span>
              </div>
            </div>
            <div className="ml-auto pb-1">
              <Link
                href={`/sellers/${vendor.seller_id}`}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 border border-blue-200 hover:bg-blue-50 rounded-lg px-3 py-2 transition-colors"
              >
                <Store className="w-4 h-4" /> Visit Storefront
              </Link>
            </div>
          </div>
          {vendor.company_description && (
            <p className="text-sm text-gray-600 max-w-3xl leading-relaxed">{vendor.company_description}</p>
          )}
        </div>
      </div>

      {/* Products */}
      <div>
        <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          <Package className="w-5 h-5 text-blue-500" /> Wholesale Products
        </h2>
        {products.length === 0 ? (
          <div className="text-center py-14 text-gray-400 bg-white rounded-2xl border border-gray-100">
            This vendor has no B2B products listed yet.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {products.map((p) => (
              <Link
                key={p.id}
                href={`/products/${p.id}`}
                className="group bg-white rounded-xl overflow-hidden border border-gray-100 hover:shadow-lg hover:border-blue-200 transition-all"
              >
                <div className="aspect-square bg-gray-50 overflow-hidden relative">
                  {p.images && p.images.length > 0 ? (
                    <img
                      src={p.images[0]}
                      alt={p.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Package className="w-8 h-8 text-gray-300" />
                    </div>
                  )}
                  {p.moq != null && (
                    <span className="absolute bottom-2 left-2 bg-blue-600/90 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                      MOQ {p.moq}
                    </span>
                  )}
                </div>
                <div className="p-3">
                  <h3 className="text-sm font-medium text-gray-800 line-clamp-2 group-hover:text-blue-600 transition-colors">
                    {p.name}
                  </h3>
                  <div className="flex items-baseline justify-between mt-1.5">
                    <span className="text-base font-bold text-gray-900">${Number(p.price).toFixed(2)}</span>
                    <span className="text-[11px] text-gray-400">{p.stock} in stock</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
