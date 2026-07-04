import { useState, useRef } from "react";
import { Link } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit, Trash2, Eye, Package, AlertCircle, Upload, Download, FileSpreadsheet, CheckCircle2, X, Loader2, Crown, Lock, ArrowRight } from "lucide-react";

const TOKEN = () => localStorage.getItem("token");

async function apiFetch(path: string, opts: RequestInit = {}) {
  const r = await fetch(`/api${path}`, {
    ...opts,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${TOKEN()}`, ...(opts.headers ?? {}) },
  });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

type SellerProduct = {
  id: number; name: string; price: number; compare_price?: number;
  stock: number; status: string; images: string[]; sku?: string;
  sales_count?: number; rating?: number; review_count?: number; created_at: string;
};

const STATUS_STYLE: Record<string, { cls: string; dot: string }> = {
  active:   { cls: "bg-emerald-100 text-emerald-700", dot: "bg-emerald-500" },
  draft:    { cls: "bg-gray-100 text-gray-600",       dot: "bg-gray-400"    },
  inactive: { cls: "bg-amber-100 text-amber-700",     dot: "bg-amber-500"   },
};

type BulkResult = { created: number; failed: number; errors: { row: number; message: string }[] };

export default function SellerProducts() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [filter, setFilter] = useState<"all" | "active" | "draft" | "inactive">("all");
  const [bulkOpen, setBulkOpen] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [bulkFile, setBulkFile] = useState<File | null>(null);
  const [bulkUploading, setBulkUploading] = useState(false);
  const [bulkResult, setBulkResult] = useState<BulkResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const downloadTemplate = () => {
    const a = document.createElement("a");
    a.href = `/api/seller/products/template`;
    a.download = "neksell-products-template.xlsx";
    a.click();
  };

  const handleBulkUpload = async () => {
    if (!bulkFile) return;
    setBulkUploading(true);
    setBulkResult(null);
    try {
      const form = new FormData();
      form.append("file", bulkFile);
      const r = await fetch("/api/seller/products/bulk", {
        method: "POST",
        headers: { Authorization: `Bearer ${TOKEN()}` },
        body: form,
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error ?? "Upload failed");
      setBulkResult(data as BulkResult);
      if (data.created > 0) {
        qc.invalidateQueries({ queryKey: ["seller/products"] });
        toast({ title: `${data.created} products imported`, description: data.failed ? `${data.failed} rows had errors.` : "All rows processed successfully." });
      }
    } catch (e: unknown) {
      toast({ title: "Upload failed", description: (e as Error).message, variant: "destructive" });
    } finally {
      setBulkUploading(false);
    }
  };

  /* Membership gate */
  const { data: membershipData, isLoading: membershipLoading } = useQuery<{ membership: { plan_name: string; end_date: string } | null }>({
    queryKey: ["seller-membership"],
    queryFn: () => apiFetch("/seller/membership"),
  });

  /* Fetch seller's own products (all statuses) */
  const { data, isLoading, error } = useQuery<{ products: SellerProduct[]; total: number }>({
    queryKey: ["seller/products"],
    queryFn: () => apiFetch("/seller/products"),
    enabled: !!membershipData?.membership,
  });

  const deleteProduct = useMutation({
    mutationFn: (id: number) => apiFetch(`/products/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["seller/products"] });
      toast({ title: "Product deleted" });
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const allProducts: SellerProduct[] = data?.products ?? [];
  const products = filter === "all" ? allProducts : allProducts.filter((p) => p.status === filter);

  const counts = {
    all: allProducts.length,
    active: allProducts.filter((p) => p.status === "active").length,
    draft: allProducts.filter((p) => p.status === "draft").length,
    inactive: allProducts.filter((p) => p.status === "inactive").length,
  };

  /* Membership gate screen */
  if (membershipLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-orange-400" />
      </div>
    );
  }

  if (!membershipData?.membership) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Products</h1>
          <p className="text-sm text-gray-400 mt-0.5">Manage your product listings</p>
        </div>

        {/* Gate */}
        <div className="bg-gradient-to-br from-orange-50 to-amber-50 border-2 border-orange-200 rounded-2xl p-10 text-center max-w-2xl mx-auto">
          <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-5">
            <Lock className="w-8 h-8 text-orange-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Membership Required</h2>
          <p className="text-gray-500 mb-6 max-w-sm mx-auto">
            You need an active membership plan to list products and sell on NekSell. Choose a plan to get started — the Starter plan is free!
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
            <Link href="/seller/membership">
              <button className="flex items-center gap-2 px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-xl transition-colors shadow">
                <Crown className="w-5 h-5" />
                View Membership Plans
                <ArrowRight className="w-4 h-4" />
              </button>
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-3 gap-4 text-sm text-gray-500 max-w-md mx-auto">
            {[
              { icon: "🚀", label: "Starter", note: "Free forever" },
              { icon: "⭐", label: "Professional", note: "Most popular" },
              { icon: "👑", label: "Enterprise", note: "Unlimited products" },
            ].map((p) => (
              <div key={p.label} className="bg-white rounded-xl p-3 border border-orange-100 shadow-sm">
                <div className="text-2xl mb-1">{p.icon}</div>
                <div className="font-semibold text-gray-700 text-xs">{p.label}</div>
                <div className="text-gray-400 text-xs">{p.note}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Active membership banner */}
      <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-xl px-4 py-2.5 text-sm text-green-700">
        <Crown className="w-4 h-4 text-green-600 shrink-0" />
        <span>
          <strong>{membershipData.membership.plan_name}</strong> plan active ·{" "}
          expires {new Date(membershipData.membership.end_date).toLocaleDateString()}
        </span>
        <Link href="/seller/membership" className="ml-auto text-xs text-green-600 underline hover:text-green-800">Manage</Link>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Products</h1>
          <p className="text-sm text-gray-400 mt-0.5">{counts.all} total listings</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => { setBulkOpen(true); setBulkFile(null); setBulkResult(null); }}
            className="gap-2 border-orange-200 text-orange-600 hover:bg-orange-50"
            data-testid="button-bulk-upload"
          >
            <Upload className="h-4 w-4" /> Bulk Upload
          </Button>
          <Link href="/seller/products/new">
            <Button className="bg-orange-500 hover:bg-orange-600 text-white gap-2" data-testid="button-add-product">
              <Plus className="h-4 w-4" /> Add Product
            </Button>
          </Link>
        </div>
      </div>

      {/* Status filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {(["all", "active", "draft", "inactive"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 capitalize ${
              filter === f ? "bg-orange-500 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {f}
            <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${
              filter === f ? "bg-white/20 text-white" : "bg-gray-200 text-gray-500"
            }`}>
              {counts[f]}
            </span>
          </button>
        ))}
      </div>

      {/* Error state */}
      {error && (
        <div className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{(error as Error).message.includes("Seller profile") ? "You need a seller profile to list products. Contact admin." : (error as Error).message}</span>
        </div>
      )}

      {/* Loading skeletons */}
      {isLoading && (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-gray-100 animate-pulse rounded-xl" />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!isLoading && !error && products.length === 0 && (
        <Card className="p-12 text-center border-dashed border-2 border-gray-200">
          <Package className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p className="text-gray-500 font-medium mb-1">
            {filter === "all" ? "No products yet" : `No ${filter} products`}
          </p>
          <p className="text-sm text-gray-400 mb-5">
            {filter === "all" ? "Start by adding your first product listing." : `Switch to a different filter or create a new listing.`}
          </p>
          <Link href="/seller/products/new">
            <Button className="bg-orange-500 hover:bg-orange-600 text-white" data-testid="button-add-first-product">
              <Plus className="h-4 w-4 mr-2" /> Add Product
            </Button>
          </Link>
        </Card>
      )}

      {/* Product list */}
      {!isLoading && products.length > 0 && (
        <div className="space-y-3">
          {products.map((product) => {
            const st = STATUS_STYLE[product.status] ?? STATUS_STYLE.draft;
            return (
              <Card key={product.id} className="p-4 flex items-center gap-4 hover:shadow-md transition-shadow" data-testid={`card-product-${product.id}`}>
                {/* Thumbnail */}
                <div className="shrink-0 w-16 h-16 rounded-xl border border-gray-100 overflow-hidden bg-gray-50 flex items-center justify-center">
                  {product.images?.[0] ? (
                    <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                  ) : (
                    <Package className="w-6 h-6 text-gray-300" />
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-800 truncate">{product.name}</p>
                  <div className="flex items-center gap-3 mt-1 flex-wrap">
                    <span className="text-sm font-bold text-orange-600">${product.price.toFixed(2)}</span>
                    {product.compare_price && product.compare_price > product.price && (
                      <span className="text-xs text-gray-400 line-through">${product.compare_price.toFixed(2)}</span>
                    )}
                    {product.sku && <span className="text-xs text-gray-400">SKU: {product.sku}</span>}
                  </div>
                  <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                    <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${st.cls}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                      {product.status.charAt(0).toUpperCase() + product.status.slice(1)}
                    </span>
                    <span className="text-xs text-gray-400">Stock: <span className={product.stock <= 5 ? "text-red-500 font-semibold" : ""}>{product.stock}</span></span>
                    {product.sales_count != null && product.sales_count > 0 && (
                      <span className="text-xs text-gray-400">Sold: {product.sales_count}</span>
                    )}
                    {product.review_count != null && product.review_count > 0 && (
                      <span className="text-xs text-gray-400">★ {Number(product.rating ?? 0).toFixed(1)} ({product.review_count})</span>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 shrink-0">
                  <Link href={`/products/${product.id}`}>
                    <Button variant="ghost" size="icon" title="View" data-testid={`button-view-product-${product.id}`}>
                      <Eye className="h-4 w-4 text-gray-500" />
                    </Button>
                  </Link>
                  <Link href={`/seller/products/${product.id}/edit`}>
                    <Button variant="ghost" size="icon" title="Edit" data-testid={`button-edit-product-${product.id}`}>
                      <Edit className="h-4 w-4 text-blue-500" />
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="icon"
                    title="Delete"
                    data-testid={`button-delete-product-${product.id}`}
                    onClick={() => {
                      if (confirm(`Delete "${product.name}"?`)) deleteProduct.mutate(product.id);
                    }}
                    disabled={deleteProduct.isPending}
                  >
                    <Trash2 className="h-4 w-4 text-red-400" />
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
      {/* Bulk Upload Dialog */}
      <Dialog open={bulkOpen} onOpenChange={(o) => { setBulkOpen(o); if (!o) { setBulkFile(null); setBulkResult(null); } }}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5 text-orange-500" /> Bulk Product Upload
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-5 pt-1">
            {/* Download template */}
            <div className="flex items-center justify-between p-4 bg-orange-50 border border-orange-100 rounded-xl">
              <div>
                <p className="text-sm font-semibold text-gray-800">Step 1 — Download the template</p>
                <p className="text-xs text-gray-500 mt-0.5">Fill in your products and upload below</p>
              </div>
              <Button onClick={downloadTemplate} variant="outline" size="sm" className="gap-2 border-orange-200 text-orange-600 hover:bg-orange-100 shrink-0">
                <Download className="w-4 h-4" /> Download .xlsx
              </Button>
            </div>

            {/* Column reference */}
            <div className="rounded-xl border border-gray-100 overflow-hidden">
              <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100">
                <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Excel Column Reference</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-gray-100">
                      <th className="text-left px-4 py-2 font-semibold text-gray-500">Column</th>
                      <th className="text-left px-3 py-2 font-semibold text-gray-500">Required</th>
                      <th className="text-left px-3 py-2 font-semibold text-gray-500">Type</th>
                      <th className="text-left px-3 py-2 font-semibold text-gray-500">Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { field: "title",           req: true,  type: "Text",    note: "Product name" },
                      { field: "price",            req: true,  type: "Number",  note: "Selling price (e.g. 29.99)" },
                      { field: "original_price",   req: false, type: "Number",  note: "Compare-at / crossed-out price" },
                      { field: "category_id",      req: true,  type: "Number",  note: "Category numeric ID (find in admin)" },
                      { field: "sku",              req: false, type: "Text",    note: "Your internal stock-keeping unit" },
                      { field: "stock",            req: false, type: "Number",  note: "Inventory quantity (default 0)" },
                      { field: "description",      req: false, type: "Text",    note: "Short product description" },
                      { field: "status",           req: false, type: "Text",    note: "active | draft | inactive  (default: draft)" },
                      { field: "tags",             req: false, type: "Text",    note: "Comma-separated (e.g. electronics,sale)" },
                      { field: "currency",         req: false, type: "Text",    note: "3-letter code (default: USD)" },
                    ].map((col, i) => (
                      <tr key={col.field} className={i % 2 === 0 ? "" : "bg-gray-50/60"}>
                        <td className="px-4 py-2 font-mono font-semibold text-gray-800">{col.field}</td>
                        <td className="px-3 py-2">
                          {col.req
                            ? <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-red-100 text-red-600">Yes</span>
                            : <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-400">No</span>
                          }
                        </td>
                        <td className="px-3 py-2 text-blue-600 font-medium">{col.type}</td>
                        <td className="px-3 py-2 text-gray-500">{col.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Dropzone */}
            <div>
              <p className="text-sm font-semibold text-gray-800 mb-2">Step 2 — Upload your file</p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls"
                className="hidden"
                onChange={(e) => { setBulkFile(e.target.files?.[0] ?? null); setBulkResult(null); }}
              />
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault(); setDragOver(false);
                  const f = e.dataTransfer.files[0];
                  if (f) { setBulkFile(f); setBulkResult(null); }
                }}
                className={`border-2 border-dashed rounded-xl p-7 text-center cursor-pointer transition-all ${
                  dragOver ? "border-orange-400 bg-orange-50" :
                  bulkFile ? "border-emerald-300 bg-emerald-50" :
                  "border-gray-200 hover:border-orange-300 hover:bg-orange-50/30"
                }`}
              >
                {bulkFile ? (
                  <div className="flex flex-col items-center gap-2">
                    <CheckCircle2 className="w-10 h-10 text-emerald-500" />
                    <p className="text-sm font-semibold text-emerald-700">{bulkFile.name}</p>
                    <p className="text-xs text-gray-400">Click to choose a different file</p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    <Upload className="w-10 h-10 text-gray-300" />
                    <p className="text-sm font-semibold text-gray-600">Drop your .xlsx file here</p>
                    <p className="text-xs text-gray-400">or click to browse · max 500 rows · 10 MB</p>
                  </div>
                )}
              </div>
            </div>

            <Button
              onClick={handleBulkUpload}
              disabled={!bulkFile || bulkUploading}
              className="w-full bg-orange-500 hover:bg-orange-600 gap-2"
            >
              {bulkUploading ? <><Loader2 className="w-4 h-4 animate-spin" /> Processing…</> : <><Upload className="w-4 h-4" /> Upload & Import Products</>}
            </Button>

            {/* Result */}
            {bulkResult && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4 text-center">
                    <p className="text-2xl font-black text-emerald-600">{bulkResult.created}</p>
                    <p className="text-xs font-semibold text-emerald-700 mt-0.5">Products Created</p>
                  </div>
                  <div className="bg-red-50 border border-red-100 rounded-xl p-4 text-center">
                    <p className="text-2xl font-black text-red-500">{bulkResult.failed}</p>
                    <p className="text-xs font-semibold text-red-600 mt-0.5">Rows Failed</p>
                  </div>
                </div>
                {bulkResult.errors.length > 0 && (
                  <div className="bg-red-50 border border-red-100 rounded-xl p-4 space-y-1.5">
                    <p className="text-xs font-bold text-red-600 uppercase tracking-wide mb-2">Row Errors</p>
                    {bulkResult.errors.map((e) => (
                      <div key={e.row} className="flex items-start gap-2 text-xs text-red-700">
                        <span className="font-mono font-bold shrink-0">Row {e.row}:</span>
                        <span>{e.message}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
