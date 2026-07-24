import { useState } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useListProducts, ListProductsSort } from "@workspace/api-client-react";
import { ProductCard } from "@/components/product-card";
import { Skeleton } from "@/components/ui/skeleton";
import { SlidersHorizontal } from "lucide-react";
import { useI18n } from "@/lib/i18n";

const BASE_URL = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

export default function Products() {
  const [location] = useLocation();
  const params = new URLSearchParams(
    typeof window !== "undefined" ? window.location.search : ""
  );
  const { t, lang } = useI18n();

  const [sort, setSort] = useState<ListProductsSort>(
    (params.get("sort") as ListProductsSort) ?? "newest"
  );
  const [categoryFilter, setCategoryFilter] = useState<number | undefined>(undefined);
  const [showFilters, setShowFilters] = useState(false);

  const isFeatured = params.get("featured") === "true";
  const isB2b = params.get("is_b2b") === "true";
  const search = params.get("q") ?? "";

  const { data, isLoading } = useListProducts({
    search: search || undefined,
    sort,
    limit: 40,
    ...(isFeatured ? { featured: true } : {}),
    ...(isB2b ? { is_b2b: true } : {}),
    ...(lang !== "en" ? { lang } as any : {}),
  });

  const langQ = lang !== "en" ? `?lang=${lang}` : "";
  const { data: categories } = useQuery<any[]>({
    queryKey: ["categories", lang],
    queryFn: () => fetch(`${BASE_URL}/api/categories${langQ}`).then((r) => r.json()),
    staleTime: 60_000,
  });

  const categoryMap = new Map<number, string>(
    categories?.map((c) => [c.id, c.name]) ?? []
  );

  const topCategories = categories?.filter((c) => !c.parent_id) ?? [];

  const allProducts = data?.products ?? [];
  const filtered = categoryFilter
    ? allProducts.filter((p) => p.category_id === categoryFilter)
    : allProducts;

  return (
    <div className="container mx-auto px-4 py-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-lg font-bold text-gray-800">
            {isFeatured ? t("featured_products") : isB2b ? "B2B Bulk Products" : t("all_products")}
          </h1>
          {!isLoading && (
            <p className="text-sm text-gray-500">
              {filtered.length} {t("products_found")}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Sort */}
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as ListProductsSort)}
            className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-orange-300 bg-white"
          >
            <option value="newest">{t("sort_newest")}</option>
            <option value="price_asc">{t("sort_price_asc")}</option>
            <option value="price_desc">{t("sort_price_desc")}</option>
            <option value="popular">{t("sort_popular")}</option>
          </select>

          {/* Filter toggle (mobile) */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="sm:hidden flex items-center gap-1.5 text-sm border border-gray-200 rounded-lg px-3 py-1.5 bg-white"
          >
            <SlidersHorizontal className="w-4 h-4" />
            {t("filters")}
          </button>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Sidebar filters */}
        <aside
          className={`${
            showFilters ? "block" : "hidden"
          } sm:block w-48 shrink-0`}
        >
          <div className="bg-white rounded-xl border border-gray-100 p-4 space-y-4 sticky top-20">
            {/* Category filter */}
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-2">{t("category")}</h3>
              <div className="space-y-1">
                <button
                  onClick={() => setCategoryFilter(undefined)}
                  className={`w-full text-left text-sm px-2 py-1.5 rounded-lg transition-colors ${
                    !categoryFilter
                      ? "bg-orange-50 text-orange-600 font-medium"
                      : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {t("all_cat")}
                </button>
                {topCategories.map((c) => (
                  <button
                    key={c.id}
                    onClick={() =>
                      setCategoryFilter(categoryFilter === c.id ? undefined : c.id)
                    }
                    className={`w-full text-left text-sm px-2 py-1.5 rounded-lg transition-colors ${
                      categoryFilter === c.id
                        ? "bg-orange-50 text-orange-600 font-medium"
                        : "text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    {c.name}
                    {c.product_count !== undefined && (
                      <span className="float-right text-gray-400 text-xs">
                        {c.product_count}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Product grid */}
        <div className="flex-1 min-w-0">
          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="bg-white rounded-xl overflow-hidden border border-gray-100">
                  <Skeleton className="aspect-[3/3.5] w-full rounded-none" />
                  <div className="p-3 space-y-2">
                    <Skeleton className="h-3 w-2/3" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-3 w-1/2" />
                    <Skeleton className="h-5 w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 bg-white rounded-xl border border-gray-100">
              <p className="text-gray-400 text-lg font-medium">{t("no_products")}</p>
              <p className="text-gray-300 text-sm mt-1">{t("no_products_hint")}</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filtered.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  categoryName={
                    product.category_id
                      ? categoryMap.get(product.category_id)
                      : undefined
                  }
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
