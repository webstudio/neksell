import { useState, useCallback } from "react";
import { Search, Star, StarOff, Package, Zap, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

const MAX_FEATURED = 12;

type FeaturedProduct = {
  id: number;
  name: string;
  price: number;
  images: string[];
  status: string;
  is_featured: boolean;
  sales_count: number;
  seller_name: string | null;
};

type ApiResponse = {
  products: FeaturedProduct[];
  total: number;
  featured_count: number;
  page: number;
};

function authHeaders() {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : ({} as Record<string, string>);
}

async function fetchFeatured(search: string, featuredOnly: boolean, page: number): Promise<ApiResponse> {
  const params = new URLSearchParams({ page: String(page), limit: "20" });
  if (search) params.set("search", search);
  if (featuredOnly) params.set("featured", "true");
  const res = await fetch(`/api/admin/featured-products?${params}`, { headers: authHeaders() });
  if (!res.ok) throw new Error("Failed to load products");
  return res.json();
}

async function toggleFeatured(id: number, is_featured: boolean): Promise<void> {
  const res = await fetch(`/api/admin/products/${id}/featured`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify({ is_featured }),
  });
  if (!res.ok) throw new Error("Failed to update product");
}

export default function AdminFeatured() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [page, setPage] = useState(1);

  const queryKey = ["admin-featured", search, featuredOnly, page];
  const { data, isLoading } = useQuery({
    queryKey,
    queryFn: () => fetchFeatured(search, featuredOnly, page),
    staleTime: 30_000,
  });

  const mutation = useMutation({
    mutationFn: ({ id, is_featured }: { id: number; is_featured: boolean }) =>
      toggleFeatured(id, is_featured),
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: ["admin-featured"] });
      toast({
        title: vars.is_featured ? "Product featured!" : "Removed from featured",
        description: vars.is_featured
          ? "This product will now appear on the homepage."
          : "This product has been removed from the homepage.",
      });
    },
    onError: (e: any) => {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    },
  });

  const handleToggle = useCallback((product: FeaturedProduct) => {
    const next = !product.is_featured;
    if (next && (data?.featured_count ?? 0) >= MAX_FEATURED) {
      toast({
        title: "Slot limit reached",
        description: `You can only feature up to ${MAX_FEATURED} products at once. Remove one first.`,
        variant: "destructive",
      });
      return;
    }
    mutation.mutate({ id: product.id, is_featured: next });
  }, [data?.featured_count, mutation, toast]);

  const products = data?.products ?? [];
  const featuredCount = data?.featured_count ?? 0;
  const total = data?.total ?? 0;
  const slotsLeft = MAX_FEATURED - featuredCount;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-bold text-gray-900">Featured Products</h1>
            <span className="inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full bg-orange-100 text-orange-600">
              <Zap className="w-3 h-3" /> PAID MODULE
            </span>
          </div>
          <p className="text-sm text-gray-400">
            Featured products appear prominently on the homepage. Sellers pay to get their products here.
          </p>
        </div>

        {/* Slots indicator */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm px-5 py-3 flex items-center gap-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{featuredCount}</p>
            <p className="text-xs text-gray-400">Active</p>
          </div>
          <div className="w-px h-8 bg-gray-100" />
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-400">{MAX_FEATURED}</p>
            <p className="text-xs text-gray-400">Max Slots</p>
          </div>
          <div className="text-center">
            <p className={`text-2xl font-bold ${slotsLeft <= 2 ? "text-red-500" : "text-emerald-500"}`}>{slotsLeft}</p>
            <p className="text-xs text-gray-400">Available</p>
          </div>
        </div>
      </div>

      {/* Slot bar */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Featured Slot Usage</p>
          <p className="text-xs text-gray-400">{featuredCount} / {MAX_FEATURED} slots used</p>
        </div>
        <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              featuredCount >= MAX_FEATURED ? "bg-red-400" : featuredCount >= MAX_FEATURED * 0.75 ? "bg-amber-400" : "bg-emerald-400"
            }`}
            style={{ width: `${Math.min(100, (featuredCount / MAX_FEATURED) * 100)}%` }}
          />
        </div>
        <p className="text-xs text-gray-400 mt-1.5">
          {featuredCount >= MAX_FEATURED
            ? "All slots are full — remove a product before adding another."
            : `${slotsLeft} slot${slotsLeft !== 1 ? "s" : ""} available for new featured products`}
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-100 p-4 flex flex-col sm:flex-row gap-3 shadow-sm">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search products…"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full pl-9 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-300"
          />
        </div>
        <button
          onClick={() => { setFeaturedOnly((v) => !v); setPage(1); }}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
            featuredOnly
              ? "bg-orange-500 text-white border-orange-500"
              : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
          }`}
        >
          <Star className="w-4 h-4" />
          {featuredOnly ? "Showing featured only" : "Show featured only"}
        </button>
      </div>

      {/* Product table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {/* Header row */}
        <div className="px-6 py-3 bg-gray-50 border-b border-gray-100 grid grid-cols-12 gap-4 text-xs font-semibold text-gray-400 uppercase tracking-wide">
          <div className="col-span-5">Product</div>
          <div className="col-span-2">Seller</div>
          <div className="col-span-2">Price</div>
          <div className="col-span-1">Sales</div>
          <div className="col-span-2 text-center">Featured</div>
        </div>

        {isLoading ? (
          <div className="divide-y divide-gray-50">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="px-6 py-4 flex items-center gap-4 animate-pulse">
                <div className="w-12 h-12 rounded-xl bg-gray-100 shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-48 bg-gray-100 rounded" />
                  <div className="h-3 w-32 bg-gray-100 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <Package className="w-10 h-10 text-gray-200 mx-auto mb-2" />
            <p className="text-gray-400">No products found</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {products.map((product) => (
              <div
                key={product.id}
                className={`px-6 py-4 grid grid-cols-12 gap-4 items-center transition-colors ${
                  product.is_featured ? "bg-orange-50/40 hover:bg-orange-50/60" : "hover:bg-gray-50/50"
                }`}
              >
                {/* Product */}
                <div className="col-span-5 flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-xl bg-gray-100 overflow-hidden shrink-0 border border-gray-100 relative">
                    {product.images?.[0] ? (
                      <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-300 text-xs">—</div>
                    )}
                    {product.is_featured && (
                      <div className="absolute -top-1 -right-1 w-4 h-4 bg-orange-500 rounded-full flex items-center justify-center">
                        <Star className="w-2.5 h-2.5 fill-white text-white" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-800 truncate">{product.name}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <p className="text-xs text-gray-400">ID #{product.id}</p>
                      {product.is_featured && (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-orange-100 text-orange-600">
                          <CheckCircle2 className="w-2.5 h-2.5" /> FEATURED
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Seller */}
                <div className="col-span-2 text-sm text-gray-500 truncate">
                  {product.seller_name ?? "—"}
                </div>

                {/* Price */}
                <div className="col-span-2">
                  <p className="text-sm font-semibold text-gray-800">${product.price.toFixed(2)}</p>
                </div>

                {/* Sales */}
                <div className="col-span-1 text-sm text-gray-500">
                  {product.sales_count ?? 0}
                </div>

                {/* Toggle */}
                <div className="col-span-2 flex justify-center">
                  <button
                    onClick={() => handleToggle(product)}
                    disabled={mutation.isPending}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all disabled:opacity-50 ${
                      product.is_featured
                        ? "bg-orange-500 text-white border-orange-500 hover:bg-orange-600"
                        : "bg-white text-gray-500 border-gray-200 hover:border-orange-300 hover:text-orange-500"
                    }`}
                  >
                    {product.is_featured ? (
                      <>
                        <StarOff className="w-3.5 h-3.5" />
                        Remove
                      </>
                    ) : (
                      <>
                        <Star className="w-3.5 h-3.5" />
                        Feature
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-400">Showing {products.length} of {total} products</p>
        <div className="flex gap-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          <button
            onClick={() => setPage((p) => p + 1)}
            disabled={products.length < 20}
            className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
