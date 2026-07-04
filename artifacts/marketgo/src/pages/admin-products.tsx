import { useState } from "react";
import { useListProducts, useListCategories, useReplaceProductVariants, ListProductsSort, getGetProductQueryKey } from "@workspace/api-client-react";
import { Search, Package, Layers, Plus, Trash2, X, Check } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

const STATUS_COLOR: Record<string, string> = {
  active: "bg-emerald-100 text-emerald-700",
  inactive: "bg-gray-100 text-gray-500",
  draft: "bg-amber-100 text-amber-700",
};

type Variant = {
  id?: number;
  attribute_name: string;
  attribute_value: string;
  sku: string;
  price_modifier: number;
  stock: number;
  image_url?: string;
};

type Product = {
  id: number;
  name: string;
  price: number;
  compare_price?: number | null;
  stock: number;
  status: string;
  category_id?: number | null;
  sales_count?: number;
  images?: string[];
};

/* ── Color helpers ─────────────────────────────────────────────── */
const COLOR_KEYWORDS: Record<string, string> = {
  black: "#111827", white: "#f9fafb", red: "#ef4444", blue: "#3b82f6",
  green: "#22c55e", yellow: "#eab308", orange: "#f97316", purple: "#a855f7",
  pink: "#ec4899", gray: "#9ca3af", grey: "#9ca3af", brown: "#78350f",
  navy: "#1e3a5f", beige: "#d4b483", tan: "#c49a5a", burgundy: "#7c1d3f",
  gold: "#f59e0b", silver: "#94a3b8", teal: "#14b8a6",
  "midnight blue": "#1e3a6e", "space black": "#1f2937", "forest green": "#166534",
  "triple white": "#f3f4f6", "dark wash": "#374151", "classic blue": "#2563eb",
  "titanium black": "#1f2937", "titanium gray": "#6b7280",
  "titanium violet": "#7c3aed", "titanium yellow": "#ca8a04",
};
function resolveColor(value: string): string | null {
  const lower = value.toLowerCase();
  if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value)) return value;
  const entries = Object.entries(COLOR_KEYWORDS).sort((a, b) => b[0].length - a[0].length);
  for (const [key, hex] of entries) {
    if (lower.includes(key)) return hex;
  }
  return null;
}
function isColorAttr(name: string) { return /colou?r/i.test(name); }
function isLight(hex: string) {
  const r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 160;
}

/* ── Variant preview chips ─────────────────────────────────────── */
function VariantPreview({ variants }: { variants: Variant[] }) {
  const groups = variants.reduce<Record<string, string[]>>((acc, v) => {
    (acc[v.attribute_name] ??= []).push(v.attribute_value);
    return acc;
  }, {});
  return (
    <div className="flex flex-wrap gap-1.5">
      {Object.entries(groups).map(([attr, vals]) => {
        const isColor = isColorAttr(attr);
        return vals.slice(0, 5).map((val) => {
          if (isColor) {
            const hex = resolveColor(val);
            return (
              <span
                key={val}
                title={val}
                className="w-5 h-5 rounded-full border border-gray-200 shrink-0"
                style={hex ? { backgroundColor: hex } : { background: "conic-gradient(red,yellow,lime,aqua,blue,magenta,red)" }}
              />
            );
          }
          return (
            <span key={val} className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-600 font-medium">
              {val}
            </span>
          );
        });
      })}
      {Object.values(groups).flat().length > 5 && (
        <span className="text-[10px] text-gray-400">+more</span>
      )}
    </div>
  );
}

/* ── Variant editor inside the sheet ──────────────────────────── */
function VariantEditor({ productId, onClose }: { productId: number; onClose: () => void }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const replaceVariants = useReplaceProductVariants();

  const { data: rawVariants, isLoading } = useQuery<Variant[]>({
    queryKey: ["products", productId, "variants"],
    queryFn: () =>
      fetch(`/api/products/${productId}/variants`).then((r) => r.json()),
    staleTime: 0,
  });

  const [rows, setRows] = useState<Variant[]>([]);
  const [initialised, setInitialised] = useState(false);

  if (!initialised && rawVariants) {
    setRows(rawVariants.map((v) => ({
      attribute_name: v.attribute_name ?? "",
      attribute_value: v.attribute_value ?? "",
      sku: (v as any).sku ?? "",
      price_modifier: v.price_modifier ?? 0,
      stock: v.stock ?? 0,
      image_url: v.image_url ?? "",
    })));
    setInitialised(true);
  }

  const addRow = () => setRows((r) => [...r, { attribute_name: "", attribute_value: "", sku: "", price_modifier: 0, stock: 0, image_url: "" }]);
  const removeRow = (i: number) => setRows((r) => r.filter((_, j) => j !== i));
  const updateRow = (i: number, key: keyof Variant, val: string) => {
    setRows((r) => {
      const next = [...r];
      next[i] = { ...next[i], [key]: key === "price_modifier" || key === "stock" ? (val === "" ? 0 : Number(val)) : val };
      return next;
    });
  };

  const save = async () => {
    const cleaned = rows
      .filter((v) => v.attribute_name.trim() && v.attribute_value.trim())
      .map((v, idx) => ({
        attribute_name: v.attribute_name.trim(),
        attribute_value: v.attribute_value.trim(),
        sku: v.sku?.trim() || null,
        price_modifier: Number(v.price_modifier) || 0,
        stock: Number(v.stock) || 0,
        image_url: v.image_url?.trim() || null,
        sort_order: idx,
      }));
    try {
      await replaceVariants.mutateAsync({ id: productId, data: { variants: cleaned } });
      queryClient.invalidateQueries({ queryKey: ["products", productId, "variants"] });
      queryClient.invalidateQueries({ queryKey: getGetProductQueryKey(productId) });
      toast({ title: "Variants saved" });
      onClose();
    } catch (e: any) {
      toast({ title: "Save failed", description: e?.response?.data?.error ?? e.message, variant: "destructive" });
    }
  };

  const groups = rows.reduce<Record<string, Variant[]>>((acc, v) => {
    if (v.attribute_name) (acc[v.attribute_name] ??= []).push(v);
    return acc;
  }, {});

  return (
    <div className="flex flex-col gap-4 h-full">
      {/* Live preview */}
      {Object.keys(groups).length > 0 && (
        <div className="rounded-xl bg-orange-50 border border-orange-100 p-3 space-y-3">
          <p className="text-xs font-semibold text-orange-700 uppercase tracking-wide">Preview</p>
          {Object.entries(groups).map(([attr, opts]) => {
            const isColor = isColorAttr(attr);
            return (
              <div key={attr} className="space-y-1.5">
                <p className="text-xs font-medium text-gray-600">{attr}</p>
                <div className="flex flex-wrap gap-2">
                  {opts.map((opt, i) => {
                    if (isColor) {
                      const hex = resolveColor(opt.attribute_value);
                      return (
                        <span
                          key={i}
                          title={opt.attribute_value}
                          className="w-8 h-8 rounded-full border-2 border-white shadow-sm flex items-center justify-center text-[10px] font-bold"
                          style={hex ? { backgroundColor: hex, color: isLight(hex) ? "#374151" : "#fff" } : { background: "conic-gradient(red,yellow,lime,aqua,blue,magenta,red)" }}
                        >
                          {!hex && "?"}
                        </span>
                      );
                    }
                    return (
                      <span key={i} className="px-2.5 py-1 rounded-md border border-gray-200 text-xs font-medium text-gray-700 bg-white">
                        {opt.attribute_value || "—"}
                        {opt.price_modifier !== 0 && (
                          <span className="ml-1 text-gray-400">{opt.price_modifier > 0 ? `+$${opt.price_modifier}` : `-$${Math.abs(opt.price_modifier)}`}</span>
                        )}
                      </span>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Variant rows */}
      {isLoading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => <div key={i} className="h-16 bg-gray-100 animate-pulse rounded-lg" />)}
        </div>
      ) : (
        <div className="space-y-2 flex-1 overflow-y-auto pr-1">
          {rows.map((v, i) => (
            <div key={i} className="rounded-lg border border-gray-200 p-3 space-y-2 bg-white">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-gray-500">Variant {i + 1}</span>
                <button
                  onClick={() => removeRow(i)}
                  className="p-1 rounded text-red-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wide">Attribute</label>
                  <Input
                    value={v.attribute_name}
                    onChange={(e) => updateRow(i, "attribute_name", e.target.value)}
                    placeholder="Color / Size / Material…"
                    className="text-sm mt-0.5"
                    list="attr-suggestions"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wide">Value</label>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    {isColorAttr(v.attribute_name) && v.attribute_value && (
                      <span
                        className="w-6 h-6 rounded-full border border-gray-200 shrink-0"
                        style={{ backgroundColor: resolveColor(v.attribute_value) ?? "#e5e7eb" }}
                      />
                    )}
                    <Input
                      value={v.attribute_value}
                      onChange={(e) => updateRow(i, "attribute_value", e.target.value)}
                      placeholder="e.g. Red / Large"
                      className="text-sm"
                    />
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wide">Price +/-</label>
                  <Input type="number" step="0.01" value={v.price_modifier} onChange={(e) => updateRow(i, "price_modifier", e.target.value)} className="text-sm mt-0.5" />
                </div>
                <div>
                  <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wide">Stock</label>
                  <Input type="number" value={v.stock} onChange={(e) => updateRow(i, "stock", e.target.value)} className="text-sm mt-0.5" />
                </div>
                <div>
                  <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wide">SKU</label>
                  <Input value={v.sku ?? ""} onChange={(e) => updateRow(i, "sku", e.target.value)} placeholder="Optional" className="text-sm mt-0.5" />
                </div>
              </div>
              <div className="flex items-center gap-2">
                {v.image_url && (
                  <div className="w-10 h-10 rounded-lg border border-gray-200 overflow-hidden shrink-0 bg-gray-50">
                    <img src={v.image_url} alt="" className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
                  </div>
                )}
                <div className="flex-1">
                  <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wide">
                    Photo URL <span className="normal-case font-normal text-gray-300">(shown in gallery when selected)</span>
                  </label>
                  <Input
                    value={v.image_url ?? ""}
                    onChange={(e) => updateRow(i, "image_url", e.target.value)}
                    placeholder="https://example.com/photo.jpg"
                    className="text-sm mt-0.5"
                  />
                </div>
              </div>
            </div>
          ))}

          <datalist id="attr-suggestions">
            <option value="Color" /><option value="Size" /><option value="Material" />
            <option value="Storage" /><option value="RAM" /><option value="Style" />
            <option value="Finish" /><option value="Flavour" /><option value="Scent" />
          </datalist>

          <Button type="button" variant="outline" size="sm" onClick={addRow} className="gap-1.5 w-full">
            <Plus className="w-3.5 h-3.5" /> Add Variant
          </Button>
        </div>
      )}

      <div className="flex gap-2 pt-2 border-t border-gray-100">
        <Button variant="outline" size="sm" onClick={onClose} className="flex-1">Cancel</Button>
        <Button size="sm" onClick={save} disabled={replaceVariants.isPending} className="flex-1 gap-1.5">
          <Check className="w-3.5 h-3.5" />
          {replaceVariants.isPending ? "Saving…" : "Save Variants"}
        </Button>
      </div>
    </div>
  );
}

/* ── Main admin products page ─────────────────────────────────── */
export default function AdminProducts() {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<ListProductsSort>("newest");
  const [page, setPage] = useState(1);
  const [variantProduct, setVariantProduct] = useState<Product | null>(null);

  const { data, isLoading } = useListProducts({ search: search || undefined, sort, limit: 30, page });
  const { data: categories } = useListCategories({});

  const categoryMap = new Map<number, string>(categories?.map((c) => [c.id, c.name]) ?? []);
  const products: Product[] = (data?.products ?? []) as Product[];
  const total = data?.total ?? 0;

  const { data: variantCounts } = useQuery<Record<number, number>>({
    queryKey: ["admin-product-variant-counts", products.map((p) => p.id).join(",")],
    queryFn: async () => {
      if (products.length === 0) return {};
      const ids = products.map((p) => p.id);
      const counts: Record<number, number> = {};
      await Promise.all(
        ids.map(async (id) => {
          const r = await fetch(`/api/products/${id}/variants`);
          const rows = await r.json();
          counts[id] = Array.isArray(rows) ? rows.length : 0;
        }),
      );
      return counts;
    },
    enabled: products.length > 0,
    staleTime: 30_000,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Products</h1>
        <p className="text-sm text-gray-400 mt-0.5">{total} products across all sellers</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-100 p-4 flex flex-col sm:flex-row gap-3 shadow-sm">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full pl-9 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-300"
          />
        </div>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as ListProductsSort)}
          className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-300 bg-white"
        >
          <option value="newest">Newest first</option>
          <option value="price_asc">Price: Low → High</option>
          <option value="price_desc">Price: High → Low</option>
          <option value="popular">Most popular</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="divide-y divide-gray-50">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="px-6 py-4 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gray-100 animate-pulse shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-48 bg-gray-100 animate-pulse rounded" />
                  <div className="h-3 w-32 bg-gray-100 animate-pulse rounded" />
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
          <>
            <div className="px-6 py-3 bg-gray-50 border-b border-gray-100 grid grid-cols-12 gap-4 text-xs font-semibold text-gray-400 uppercase tracking-wide">
              <div className="col-span-4">Product</div>
              <div className="col-span-2">Category</div>
              <div className="col-span-2">Price</div>
              <div className="col-span-1">Stock</div>
              <div className="col-span-1">Status</div>
              <div className="col-span-2">Variants</div>
            </div>
            <div className="divide-y divide-gray-50">
              {products.map((product) => {
                const vCount = variantCounts?.[product.id] ?? 0;
                return (
                  <div key={product.id} className="px-6 py-4 grid grid-cols-12 gap-4 items-center hover:bg-gray-50/50 transition-colors">
                    {/* Product */}
                    <div className="col-span-4 flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-xl bg-gray-100 overflow-hidden shrink-0 border border-gray-100">
                        {product.images?.[0] ? (
                          <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-300 text-xs">—</div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-800 truncate">{product.name}</p>
                        <p className="text-xs text-gray-400">ID #{product.id}</p>
                      </div>
                    </div>

                    {/* Category */}
                    <div className="col-span-2 text-sm text-gray-500 truncate">
                      {product.category_id ? (categoryMap.get(product.category_id) ?? "—") : "—"}
                    </div>

                    {/* Price */}
                    <div className="col-span-2">
                      <p className="text-sm font-semibold text-gray-800">${product.price.toFixed(2)}</p>
                      {product.compare_price && product.compare_price > product.price && (
                        <p className="text-xs text-gray-400 line-through">${product.compare_price.toFixed(2)}</p>
                      )}
                    </div>

                    {/* Stock */}
                    <div className="col-span-1 text-sm">
                      <span className={product.stock <= 5 ? "text-red-500 font-medium" : "text-gray-500"}>
                        {product.stock}
                      </span>
                    </div>

                    {/* Status */}
                    <div className="col-span-1">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${STATUS_COLOR[product.status] ?? "bg-gray-100 text-gray-500"}`}>
                        {product.status}
                      </span>
                    </div>

                    {/* Variants */}
                    <div className="col-span-2 flex items-center gap-2">
                      {vCount > 0 ? (
                        <button
                          onClick={() => setVariantProduct(product)}
                          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-orange-50 hover:bg-orange-100 border border-orange-200 text-orange-700 text-xs font-semibold transition-colors"
                        >
                          <Layers className="w-3 h-3" />
                          {vCount} variant{vCount !== 1 ? "s" : ""}
                        </button>
                      ) : (
                        <button
                          onClick={() => setVariantProduct(product)}
                          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-dashed border-gray-300 text-gray-400 hover:border-orange-300 hover:text-orange-500 text-xs transition-colors"
                        >
                          <Plus className="w-3 h-3" /> Add
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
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
            disabled={products.length < 30}
            className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      </div>

      {/* Variant management sheet */}
      <Sheet open={!!variantProduct} onOpenChange={(open) => { if (!open) setVariantProduct(null); }}>
        <SheetContent side="right" className="w-full sm:max-w-lg flex flex-col gap-0 p-0">
          <SheetHeader className="px-6 py-4 border-b border-gray-100 shrink-0">
            <SheetTitle className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-orange-500" />
              Manage Variants
            </SheetTitle>
            {variantProduct && (
              <p className="text-sm text-gray-500 mt-0.5 truncate">{variantProduct.name}</p>
            )}
          </SheetHeader>
          <div className="flex-1 overflow-y-auto px-6 py-4">
            {variantProduct && (
              <VariantEditor
                productId={variantProduct.id}
                onClose={() => setVariantProduct(null)}
              />
            )}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
