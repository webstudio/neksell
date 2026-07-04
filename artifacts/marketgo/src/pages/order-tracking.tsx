import { useState } from "react";
import { useLocation } from "wouter";
import { Link } from "wouter";
import { Search, Package, CheckCircle, Clock, Truck, XCircle, ShoppingBag, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const STATUS_STEPS = [
  { key: "pending",           label: "Order Placed",     icon: Clock },
  { key: "processing",        label: "Processing",       icon: Package },
  { key: "shipped",           label: "Shipped",          icon: Truck },
  { key: "out_for_delivery",  label: "Out for Delivery", icon: Truck },
  { key: "delivered",         label: "Delivered",        icon: CheckCircle },
];

const STATUS_BADGES: Record<string, { label: string; cls: string; icon: React.ElementType }> = {
  pending:          { label: "Pending",          cls: "bg-yellow-100 text-yellow-700", icon: Clock },
  processing:       { label: "Processing",       cls: "bg-blue-100 text-blue-700",     icon: Package },
  shipped:          { label: "Shipped",          cls: "bg-indigo-100 text-indigo-700", icon: Truck },
  out_for_delivery: { label: "Out for Delivery", cls: "bg-purple-100 text-purple-700", icon: Truck },
  delivered:        { label: "Delivered",        cls: "bg-green-100 text-green-700",   icon: CheckCircle },
  cancelled:        { label: "Cancelled",        cls: "bg-red-100 text-red-700",       icon: XCircle },
};

interface TrackResult {
  order_number: string;
  status: string;
  placed_at: string;
  item_count: number;
  total: number;
  shipping_address: { city?: string; country?: string };
  timeline: { step: string; label: string; done: boolean; active: boolean }[];
}

export default function OrderTracking() {
  const [location] = useLocation();
  const params = new URLSearchParams(location.includes("?") ? location.split("?")[1] : "");
  const initialOrder = params.get("order") ?? "";

  const [input, setInput] = useState(initialOrder);
  const [result, setResult] = useState<TrackResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleTrack(e?: React.FormEvent) {
    e?.preventDefault();
    const val = input.trim().toUpperCase();
    if (!val) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const base = (import.meta as any).env.BASE_URL?.replace(/\/$/, "") ?? "";
      const res = await fetch(`${base}/api/orders/track/${encodeURIComponent(val)}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Order not found");
      } else {
        setResult(data);
      }
    } catch {
      setError("Failed to connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  // Auto-search if order number present in URL
  useState(() => {
    if (initialOrder) {
      setTimeout(() => handleTrack(), 100);
    }
  });

  const badge = result ? (STATUS_BADGES[result.status] ?? { label: result.status, cls: "bg-gray-100 text-gray-600", icon: Clock }) : null;

  return (
    <div className="min-h-[70vh] max-w-2xl mx-auto px-4 py-12">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-orange-100 mb-4">
          <Search className="w-8 h-8 text-orange-500" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Track Your Order</h1>
        <p className="text-gray-500 text-sm">Enter your order number to see the current status</p>
      </div>

      {/* Search box */}
      <form onSubmit={handleTrack} className="flex gap-3 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. ORD-1748234567890"
            className="pl-10 h-12 text-sm font-mono rounded-xl border-gray-200 focus:border-orange-400 focus:ring-orange-200"
          />
        </div>
        <Button
          type="submit"
          disabled={loading}
          className="h-12 px-6 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-xl"
        >
          {loading ? "Searching…" : "Track"}
        </Button>
      </form>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-5 text-center text-red-700 text-sm mb-6">
          <XCircle className="w-8 h-8 text-red-300 mx-auto mb-2" />
          {error}
          <p className="text-red-400 text-xs mt-1">Double-check the order number from your confirmation email.</p>
        </div>
      )}

      {/* Result */}
      {result && badge && (
        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
          {/* Top summary */}
          <div className="px-6 py-5 border-b border-gray-50">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-gray-400 mb-0.5 uppercase tracking-wide font-medium">Order Number</p>
                <p className="font-mono font-bold text-xl text-orange-600">{result.order_number}</p>
              </div>
              {(() => {
                const BadgeIcon = badge.icon;
                return (
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${badge.cls}`}>
                    <BadgeIcon className="w-3.5 h-3.5" />
                    {badge.label}
                  </span>
                );
              })()}
            </div>
            <div className="flex gap-6 mt-3 text-xs text-gray-500">
              <span>
                <strong className="text-gray-700">{result.item_count}</strong> item{result.item_count !== 1 ? "s" : ""}
              </span>
              <span>
                Placed <strong className="text-gray-700">{new Date(result.placed_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</strong>
              </span>
              {result.shipping_address?.city && (
                <span>
                  Shipping to <strong className="text-gray-700">{result.shipping_address.city}{result.shipping_address.country ? `, ${result.shipping_address.country}` : ""}</strong>
                </span>
              )}
            </div>
          </div>

          {/* Progress timeline */}
          {result.status !== "cancelled" && (
            <div className="px-6 py-5 border-b border-gray-50">
              <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-4">Delivery Progress</p>
              <div className="flex items-center gap-0">
                {STATUS_STEPS.map((step, i) => {
                  const tStep = result.timeline.find((t) => t.step === step.key);
                  const done = tStep?.done ?? false;
                  const active = tStep?.active ?? false;
                  const Icon = step.icon;
                  return (
                    <div key={step.key} className="flex items-center flex-1 min-w-0">
                      <div className="flex flex-col items-center shrink-0">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all
                          ${active ? "bg-orange-500 shadow-lg shadow-orange-200 scale-110" : done ? "bg-green-500" : "bg-gray-100"}`}>
                          <Icon className={`w-5 h-5 ${done || active ? "text-white" : "text-gray-300"}`} />
                        </div>
                        <span className={`text-[10px] mt-1.5 text-center leading-tight max-w-[64px]
                          ${active ? "text-orange-600 font-bold" : done ? "text-green-600 font-medium" : "text-gray-400"}`}>
                          {step.label}
                        </span>
                      </div>
                      {i < STATUS_STEPS.length - 1 && (
                        <div className={`h-1 flex-1 mx-1.5 rounded-full transition-all ${i < result.timeline.findIndex((t) => t.active) ? "bg-green-400" : "bg-gray-100"}`} />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {result.status === "cancelled" && (
            <div className="px-6 py-4 bg-red-50 border-b border-red-100">
              <div className="flex items-center gap-2 text-red-600 text-sm">
                <XCircle className="w-4 h-4 shrink-0" />
                <span>This order has been cancelled. Please contact support if you have questions.</span>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="px-6 py-4 flex items-center justify-between gap-3">
            <Link href="/orders">
              <button className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-orange-500 transition-colors font-medium">
                <ShoppingBag className="w-4 h-4" />
                My Orders
              </button>
            </Link>
            <Link href="/products">
              <button className="flex items-center gap-1.5 text-sm text-orange-500 hover:text-orange-600 font-medium">
                Continue Shopping <ChevronRight className="w-4 h-4" />
              </button>
            </Link>
          </div>
        </div>
      )}

      {/* Help text */}
      {!result && !error && !loading && (
        <div className="text-center text-xs text-gray-400 space-y-1">
          <p>Your order number looks like <span className="font-mono bg-gray-100 px-1.5 py-0.5 rounded">ORD-1748234567890</span></p>
          <p>You can find it in your confirmation email or on your <Link href="/orders"><span className="text-orange-500 hover:underline cursor-pointer">Orders page</span></Link>.</p>
        </div>
      )}
    </div>
  );
}
