import { useState } from "react";
import { Link, useLocation } from "wouter";
import {
  useGetCart,
  useRemoveFromCart,
  useClearCart,
  useCreateOrder,
  getGetCartQueryKey,
} from "@workspace/api-client-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import { useCurrency } from "@/lib/currency";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ShoppingCart,
  Trash2,
  X,
  MapPin,
  CreditCard,
  Loader2,
  Package,
  ChevronRight,
  Tag,
  CheckCircle,
  FileText,
  Percent,
  Search,
  PartyPopper,
  Globe,
  Lock,
  ArrowLeft,
} from "lucide-react";
import { WORLD_COUNTRIES, getCountry } from "@/lib/countries";
import { StripePaymentForm } from "@/components/stripe-payment-form";
import { PayPalPaymentButton } from "@/components/paypal-payment-button";
import { useI18n } from "@/lib/i18n";
import { getAffiliateRef } from "@/lib/affiliate-tracking";

/* ── Order success overlay ───────────────────────────────────── */
function OrderSuccessModal({
  order,
  onClose,
}: {
  order: any;
  onClose: () => void;
}) {
  const [, navigate] = useLocation();
  const { t } = useI18n();
  const orderNumber: string = order.order_number ?? `#${order.id}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md text-center overflow-hidden animate-in fade-in zoom-in-95 duration-300">
        {/* Green header */}
        <div className="bg-gradient-to-br from-green-500 to-emerald-600 px-8 py-8">
          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3">
            <PartyPopper className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-white">{t("order_placed")}</h2>
          <p className="text-green-100 text-sm mt-1">{t("order_confirmed")}</p>
        </div>

        {/* Body */}
        <div className="px-8 py-6">
          {/* Order number highlight */}
          <div className="bg-orange-50 border-2 border-orange-200 rounded-xl px-6 py-4 mb-5">
            <p className="text-xs text-gray-500 uppercase tracking-widest font-semibold mb-1">{t("order_number")}</p>
            <p className="text-2xl font-black text-orange-600 font-mono tracking-wider">{orderNumber}</p>
            <p className="text-xs text-gray-400 mt-1">{t("save_track")}</p>
          </div>

          <p className="text-sm text-gray-500 mb-5 leading-relaxed">
            {t("email_sent_desc")} {t("items_preparing")}
          </p>

          {/* Actions */}
          <div className="space-y-2">
            <button
              onClick={() => { onClose(); navigate(`/track-order?order=${encodeURIComponent(orderNumber)}`); }}
              className="w-full flex items-center justify-center gap-2 h-11 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-xl transition-colors text-sm"
            >
              <Search className="w-4 h-4" /> {t("track_order")}
            </button>
            <button
              onClick={() => { onClose(); navigate(`/orders/${order.id}`); }}
              className="w-full flex items-center justify-center gap-2 h-11 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-xl transition-colors text-sm"
            >
              {t("view_order_details")}
            </button>
            <button
              onClick={onClose}
              className="w-full text-xs text-gray-400 hover:text-gray-600 py-2 transition-colors"
            >
              {t("continue_shopping")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

/* ── Checkout modal ──────────────────────────────────────────── */
function CheckoutModal({
  items,
  rawSubtotal,
  rawShipping,
  onClose,
  onSuccess,
}: {
  items: any[];
  rawSubtotal: number;
  rawShipping: number;
  onClose: () => void;
  onSuccess: (order: any) => void;
}) {
  const { toast } = useToast();
  const { format, symbol } = useCurrency();
  const { t } = useI18n();

  /* ── Shipping address ── */
  const [fullName, setFullName] = useState("");
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [zip, setZip] = useState("");
  const [country, setCountry] = useState("US");

  /* ── Payment ── */
  const [paymentMethod, setPaymentMethod] = useState("card");

  /* ── Promo code ── */
  const [promoInput, setPromoInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [promoError, setPromoError] = useState("");
  const [promoChecking, setPromoChecking] = useState(false);

  /* ── Notes ── */
  const [notes, setNotes] = useState("");

  /* ── Fetch enabled payment methods ── */
  const { data: paymentSettings } = useQuery({
    queryKey: ["/api/settings/payment-methods"],
    queryFn: async () => {
      const r = await fetch(`${BASE}/api/settings/payment-methods`);
      return r.json() as Promise<{ stripe: boolean; paypal: boolean; bank_transfer: boolean; cod: boolean }>;
    },
  });

  // Don't build the list until settings have loaded — avoids showing disabled methods during fetch
  const enabledMethods = !paymentSettings ? [] : [
    paymentSettings.stripe         === true && { value: "card",          label: "💳 Card" },
    paymentSettings.paypal         === true && { value: "paypal",        label: "🅿️ PayPal" },
    paymentSettings.bank_transfer  === true && { value: "bank_transfer", label: "🏦 Bank Transfer" },
    paymentSettings.cod            === true && { value: "cod",           label: "💵 Cash on Delivery" },
  ].filter(Boolean) as { value: string; label: string }[];

  // Keep selected method valid; once settings load, snap to first enabled if current is disabled
  const effectiveMethod = enabledMethods.some(m => m.value === paymentMethod)
    ? paymentMethod
    : (enabledMethods[0]?.value ?? "");

  /* ── Fetch active coupons for client-side validation ── */
  const { data: couponsData } = useQuery({
    queryKey: ["/api/coupons/active"],
    queryFn: async () => {
      const r = await fetch(`${BASE}/api/coupons/active`);
      return r.json() as Promise<{ coupons: any[] }>;
    },
  });

  /* ── Fetch active tax rates ── */
  const { data: taxData } = useQuery({
    queryKey: ["/api/tax-rates"],
    queryFn: async () => {
      const r = await fetch(`${BASE}/api/tax-rates`);
      return r.json() as Promise<{ tax_rates: any[] }>;
    },
  });

  /* ── Computed totals ── */
  const subtotal = rawSubtotal;
  const shipping = rawShipping;

  const discount = (() => {
    if (!appliedCoupon) return 0;
    let d = 0;
    if (appliedCoupon.discount_type === "percentage") {
      d = (subtotal * appliedCoupon.discount_value) / 100;
    } else {
      d = appliedCoupon.discount_value;
    }
    if (appliedCoupon.max_discount) d = Math.min(d, appliedCoupon.max_discount);
    return Math.min(d, subtotal);
  })();

  const allTaxRates: any[] = taxData?.tax_rates ?? [];
  /* Only countries with active tax rates are operated countries */
  const operatedCountries = allTaxRates.filter((r: any) => r.is_active && r.region);
  /* Apply only the rate for the selected country */
  const countryRate = allTaxRates.find((r: any) => r.is_active && r.region === country) ?? null;
  const taxRates: any[] = countryRate ? [countryRate] : [];
  const tax = countryRate
    ? (() => {
        const base = countryRate.applies_to_shipping
          ? (subtotal - discount) + shipping
          : (subtotal - discount);
        return (base * countryRate.rate) / 100;
      })()
    : 0;

  const total = Math.max(0, subtotal - discount) + shipping + tax;

  /* ── Apply promo code ── */
  function handleApplyPromo() {
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    setPromoError("");
    setPromoChecking(true);

    const coupons: any[] = couponsData?.coupons ?? [];
    const found = coupons.find((c: any) => c.code === code);
    const now = new Date();

    setTimeout(() => {
      setPromoChecking(false);
      if (!found || !found.is_active) {
        setPromoError("Invalid or inactive promo code.");
        setAppliedCoupon(null);
        return;
      }
      if (found.expires_at && new Date(found.expires_at) < now) {
        setPromoError("This promo code has expired.");
        setAppliedCoupon(null);
        return;
      }
      if (found.max_uses !== null && found.usage_count >= found.max_uses) {
        setPromoError("This promo code has reached its usage limit.");
        setAppliedCoupon(null);
        return;
      }
      if (found.min_order_amount !== null && subtotal < found.min_order_amount) {
        setPromoError(`Minimum order amount for this code is $${Number(found.min_order_amount).toFixed(2)}.`);
        setAppliedCoupon(null);
        return;
      }
      setAppliedCoupon(found);
      toast({ title: `Promo code applied! You saved $${discount.toFixed(2)}` });
    }, 400);
  }

  function removePromo() {
    setAppliedCoupon(null);
    setPromoInput("");
    setPromoError("");
  }

  /* ── Two-step state ── */
  const [step, setStep] = useState<"details" | "payment">("details");
  const [createdOrderId, setCreatedOrderId] = useState<number | null>(null);
  const [stripeClientSecret, setStripeClientSecret] = useState<string | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [confirmingPayment, setConfirmingPayment] = useState(false);

  /* ── Place order ── */
  const createOrder = useCreateOrder({
    mutation: {
      onSuccess: async (order: any) => {
        const orderId: number = order.id;
        setCreatedOrderId(orderId);

        if (effectiveMethod === "card") {
          try {
            const token = localStorage.getItem("token");
            const r = await fetch(`${BASE}/api/payments/stripe/create-intent`, {
              method: "POST",
              headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
              body: JSON.stringify({ amount: total, currency: "usd", orderId }),
            });
            const data = await r.json() as { clientSecret?: string; error?: string };
            if (!r.ok || !data.clientSecret) throw new Error(data.error ?? "Failed to initialize payment");
            setStripeClientSecret(data.clientSecret);
          } catch (err: any) {
            toast({ title: "Payment setup failed", description: err.message, variant: "destructive" });
            return;
          }
        }
        setStep("payment");
      },
      onError: (err: any) => {
        toast({ title: "Order failed", description: err.message ?? "Please try again.", variant: "destructive" });
      },
    },
  });

  function handleDetailsSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!fullName || !line1 || !city || !zip || !country) {
      toast({ title: "Please fill in all required fields", variant: "destructive" });
      return;
    }
    createOrder.mutate({
      data: {
        items: items.map((item) => ({ product_id: item.product_id, quantity: item.quantity })),
        shipping_address: { full_name: fullName, line1, line2: line2 || undefined, city, state, zip, country },
        payment_method: effectiveMethod,
        coupon_code: appliedCoupon?.code ?? undefined,
        notes: notes || undefined,
        affiliate_code: getAffiliateRef() ?? undefined,
      } as any,
    });
  }

  async function handleStripeSuccess(paymentIntentId: string) {
    if (!createdOrderId) return;
    setConfirmingPayment(true);
    try {
      const token = localStorage.getItem("token");
      await fetch(`${BASE}/api/payments/stripe/confirm`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ paymentIntentId, orderId: createdOrderId }),
      });
      onSuccess({ id: createdOrderId, order_number: `ORD-${createdOrderId}` });
    } finally {
      setConfirmingPayment(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[92vh] overflow-y-auto">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white z-10">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            {step === "payment" ? (
              <button type="button" onClick={() => setStep("details")} className="mr-1 text-gray-400 hover:text-gray-600">
                <ArrowLeft className="w-5 h-5" />
              </button>
            ) : (
              <MapPin className="w-5 h-5 text-orange-500" />
            )}
            {step === "details" ? t("checkout") : t("payment_method")}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-0 px-6 pt-4">
          {["Details", "Payment"].map((label, i) => {
            const active = (i === 0 && step === "details") || (i === 1 && step === "payment");
            const done   = i === 0 && step === "payment";
            return (
              <div key={label} className="flex items-center gap-0 flex-1">
                <div className={`flex items-center gap-1.5 text-xs font-medium ${active ? "text-orange-500" : done ? "text-green-500" : "text-gray-400"}`}>
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${active ? "bg-orange-500 text-white" : done ? "bg-green-500 text-white" : "bg-gray-100 text-gray-400"}`}>
                    {done ? "✓" : i + 1}
                  </div>
                  {label}
                </div>
                {i < 1 && <div className={`h-px flex-1 mx-2 ${done ? "bg-green-300" : "bg-gray-100"}`} />}
              </div>
            );
          })}
        </div>

        {/* ── STEP 1: Details ── */}
        {step === "details" && (
        <form onSubmit={handleDetailsSubmit} className="p-6 space-y-6">

          {/* ── 1. Shipping address ── */}
          <section>
            <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-orange-400" />
              {t("shipping_address")}
            </h3>
            <div className="space-y-3">
              <div>
                <Label htmlFor="full-name">{t("full_name")} <span className="text-red-400">*</span></Label>
                <Input id="full-name" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="John Doe" required className="mt-1" />
              </div>
              <div>
                <Label htmlFor="line1">{t("address_line1")} <span className="text-red-400">*</span></Label>
                <Input id="line1" value={line1} onChange={(e) => setLine1(e.target.value)} placeholder="123 Main Street" required className="mt-1" />
              </div>
              <div>
                <Label htmlFor="line2">{t("address_line2")}</Label>
                <Input id="line2" value={line2} onChange={(e) => setLine2(e.target.value)} placeholder="Apt 4B" className="mt-1" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="city">{t("city")} <span className="text-red-400">*</span></Label>
                  <Input id="city" value={city} onChange={(e) => setCity(e.target.value)} placeholder="Sydney" required className="mt-1" />
                </div>
                <div>
                  <Label htmlFor="state">{t("state_province")}</Label>
                  <Input id="state" value={state} onChange={(e) => setState(e.target.value)} placeholder="NY" className="mt-1" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="zip">{t("zip_postal")} <span className="text-red-400">*</span></Label>
                  <Input id="zip" value={zip} onChange={(e) => setZip(e.target.value)} placeholder="10001" required className="mt-1" />
                </div>
                <div>
                  <Label htmlFor="country" className="flex items-center gap-1">
                    <Globe className="w-3.5 h-3.5 text-orange-400" />
                    {t("country_field")} <span className="text-red-400">*</span>
                  </Label>
                  <select
                    id="country"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    required
                    className="mt-1 w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300 bg-white"
                  >
                    <option value="">Select country…</option>
                    {WORLD_COUNTRIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.flag} {c.name}
                      </option>
                    ))}
                  </select>
                  {country && countryRate && (
                    <p className="text-xs text-orange-600 mt-1">
                      {countryRate.name} {countryRate.rate}% will be applied
                    </p>
                  )}
                  {country && operatedCountries.length > 0 && !countryRate && (
                    <p className="text-xs text-gray-400 mt-1">No tax for this country</p>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* ── 2. Payment method ── */}
          <section>
            <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-1.5">
              <CreditCard className="w-4 h-4 text-orange-400" />
              {t("payment_method")}
            </h3>
            {!paymentSettings ? (
              <div className="grid grid-cols-3 gap-2">
                {[1,2,3].map(i => <div key={i} className="h-10 rounded-xl bg-gray-100 animate-pulse" />)}
              </div>
            ) : enabledMethods.length === 0 ? (
              <p className="text-sm text-gray-400 italic">No payment methods are currently available.</p>
            ) : (
              <div className={`grid gap-2 ${enabledMethods.length === 1 ? "grid-cols-1" : enabledMethods.length === 2 ? "grid-cols-2" : "grid-cols-3"}`}>
                {enabledMethods.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setPaymentMethod(opt.value)}
                    className={`px-3 py-2.5 rounded-xl border-2 text-sm font-medium transition-all ${
                      effectiveMethod === opt.value
                        ? "border-orange-500 bg-orange-50 text-orange-700"
                        : "border-gray-200 text-gray-600 hover:border-gray-300"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* ── 3. Promo code ── */}
          <section>
            <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-1.5">
              <Tag className="w-4 h-4 text-orange-400" />
              {t("promo_code")}
            </h3>
            {appliedCoupon ? (
              <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-xl px-4 py-3">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-green-700">{appliedCoupon.code}</p>
                    <p className="text-xs text-green-600">
                      {appliedCoupon.discount_type === "percentage"
                        ? `${appliedCoupon.discount_value}% off`
                        : `$${appliedCoupon.discount_value} off`}
                      {appliedCoupon.description ? ` — ${appliedCoupon.description}` : ""}
                    </p>
                  </div>
                </div>
                <button type="button" onClick={removePromo} className="text-gray-400 hover:text-red-500 transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Input
                  value={promoInput}
                  onChange={(e) => { setPromoInput(e.target.value.toUpperCase()); setPromoError(""); }}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleApplyPromo())}
                  placeholder={t("promo_code")}
                  className="uppercase tracking-wider font-mono"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleApplyPromo}
                  disabled={promoChecking || !promoInput.trim()}
                  className="shrink-0 border-orange-300 text-orange-600 hover:bg-orange-50"
                >
                  {promoChecking ? <Loader2 className="w-4 h-4 animate-spin" /> : t("apply")}
                </Button>
              </div>
            )}
            {promoError && (
              <p className="text-xs text-red-500 mt-1.5 flex items-center gap-1">
                <X className="w-3 h-3" /> {promoError}
              </p>
            )}
          </section>

          {/* ── 4. Special notes ── */}
          <section>
            <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-orange-400" />
              {t("special_instructions")}
            </h3>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Leave a note for the seller (gift wrapping, delivery instructions, etc.)"
              rows={3}
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300 resize-none text-gray-700 placeholder:text-gray-400"
            />
          </section>

          {/* ── 5. Order summary ── */}
          <section className="bg-gray-50 rounded-xl p-4 space-y-2.5 text-sm">
            <h3 className="font-semibold text-gray-800 mb-1">{t("order_summary")}</h3>

            <div className="flex justify-between text-gray-600">
              <span>{t("subtotal")} ({items.length} {items.length === 1 ? t("item") : t("items")})</span>
              <span>{format(subtotal)}</span>
            </div>

            <div className="flex justify-between text-gray-600">
              <span>{t("shipping")}</span>
              <span>
                {shipping === 0
                  ? <span className="text-green-600 font-medium">{t("free_shipping")}</span>
                  : format(shipping)}
              </span>
            </div>

            {discount > 0 && (
              <div className="flex justify-between text-green-600 font-medium">
                <span className="flex items-center gap-1">
                  <Percent className="w-3.5 h-3.5" />
                  {t("discount")} ({appliedCoupon?.code})
                </span>
                <span>−{format(discount)}</span>
              </div>
            )}

            {taxRates.map((rate: any) => {
              const base = rate.applies_to_shipping
                ? (subtotal - discount) + shipping
                : (subtotal - discount);
              const taxAmt = (base * rate.rate) / 100;
              return (
                <div key={rate.id} className="flex justify-between text-gray-600">
                  <span>{rate.name} ({rate.rate}%)</span>
                  <span>{format(taxAmt)}</span>
                </div>
              );
            })}

            <div className="flex justify-between font-bold text-gray-900 pt-2.5 border-t border-gray-200 text-base">
              <span>{t("total")}</span>
              <span className="text-orange-600">{format(total)}</span>
            </div>
          </section>

          <Button
            type="submit"
            disabled={createOrder.isPending}
            className="w-full h-12 bg-orange-500 hover:bg-orange-600 text-base font-semibold"
          >
            {createOrder.isPending ? (
              <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> {t("placing_order")}</>
            ) : (
              <>{t("checkout")} · {format(total)} <ChevronRight className="w-4 h-4 ml-1" /></>
            )}
          </Button>
        </form>
        )}

        {/* ── STEP 2: Payment ── */}
        {step === "payment" && (
          <div className="p-6 space-y-5">
            {/* Order summary mini */}
            <div className="bg-gray-50 rounded-xl p-4 flex items-center justify-between text-sm">
              <span className="text-gray-500">Order total</span>
              <span className="font-bold text-gray-900 text-base">{format(total)}</span>
            </div>

            {/* Method selector */}
            <div>
              <p className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-1.5">
                <CreditCard className="w-4 h-4 text-orange-400" />
                Choose Payment Method
              </p>
              {!paymentSettings ? (
                <div className="grid grid-cols-3 gap-2 mb-5">
                  {[1,2,3].map(i => <div key={i} className="h-10 rounded-xl bg-gray-100 animate-pulse" />)}
                </div>
              ) : enabledMethods.length === 0 ? (
                <p className="text-sm text-gray-400 italic mb-5">No payment methods are currently available.</p>
              ) : (
                <div className={`grid gap-2 mb-5 ${enabledMethods.length === 1 ? "grid-cols-1" : enabledMethods.length === 2 ? "grid-cols-2" : "grid-cols-3"}`}>
                  {enabledMethods.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => { setPaymentMethod(opt.value); setPaymentError(null); }}
                      className={`px-2 py-2.5 rounded-xl border-2 text-xs font-medium transition-all ${
                        effectiveMethod === opt.value
                          ? "border-orange-500 bg-orange-50 text-orange-700"
                          : "border-gray-200 text-gray-600 hover:border-gray-300"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {paymentError && (
              <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-600 flex items-center gap-2">
                <X className="w-4 h-4 shrink-0" />
                {paymentError}
              </div>
            )}

            {/* ── Stripe card payment ── */}
            {effectiveMethod === "card" && stripeClientSecret && (
              <StripePaymentForm
                clientSecret={stripeClientSecret}
                onSuccess={handleStripeSuccess}
                onError={(msg) => setPaymentError(msg)}
              />
            )}
            {effectiveMethod === "card" && !stripeClientSecret && (
              <div className="flex items-center justify-center py-8 gap-2 text-gray-500 text-sm">
                <Loader2 className="w-5 h-5 animate-spin text-orange-500" />
                Setting up secure payment…
              </div>
            )}

            {/* ── PayPal ── */}
            {effectiveMethod === "paypal" && createdOrderId && (
              <PayPalPaymentButton
                amount={total}
                orderId={createdOrderId}
                onSuccess={() => onSuccess({ id: createdOrderId, order_number: `ORD-${createdOrderId}` })}
                onError={(msg) => setPaymentError(msg)}
              />
            )}

            {/* ── Bank Transfer ── */}
            {effectiveMethod === "bank_transfer" && (
              <div className="space-y-4">
                <div className="bg-blue-50 border border-blue-100 rounded-xl p-5 text-sm space-y-2">
                  <p className="font-semibold text-blue-800 mb-2">Bank Transfer Details</p>
                  <p className="text-blue-700"><span className="font-medium">Bank:</span> NekSell Global Bank</p>
                  <p className="text-blue-700"><span className="font-medium">Account:</span> 1234-5678-9012</p>
                  <p className="text-blue-700"><span className="font-medium">Routing:</span> 021000021</p>
                  <p className="text-blue-700"><span className="font-medium">Reference:</span> ORD-{createdOrderId}</p>
                  <p className="text-xs text-blue-500 mt-3">Please use your order number as the reference. Your order will be processed once payment is confirmed (1–3 business days).</p>
                </div>
                <Button
                  type="button"
                  onClick={() => onSuccess({ id: createdOrderId, order_number: `ORD-${createdOrderId}` })}
                  className="w-full h-11 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-xl"
                >
                  I've Initiated the Bank Transfer
                </Button>
              </div>
            )}

            {/* ── Cash on Delivery ── */}
            {effectiveMethod === "cod" && (
              <div className="space-y-4">
                <div className="bg-green-50 border border-green-100 rounded-xl p-5 text-sm space-y-2">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-2xl">💵</span>
                    <p className="font-semibold text-green-800">Cash on Delivery</p>
                  </div>
                  <p className="text-green-700">Your order will be placed and you pay in cash when it arrives at your door.</p>
                  <ul className="mt-2 space-y-1 text-green-700 text-xs list-disc list-inside">
                    <li>Have the exact amount ready for the delivery person</li>
                    <li>Order reference: <span className="font-mono font-semibold">ORD-{createdOrderId}</span></li>
                  </ul>
                </div>
                <Button
                  type="button"
                  onClick={() => onSuccess({ id: createdOrderId, order_number: `ORD-${createdOrderId}` })}
                  className="w-full h-11 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-xl"
                >
                  Place Order — Pay on Delivery
                </Button>
              </div>
            )}

            {confirmingPayment && (
              <div className="flex items-center justify-center gap-2 text-sm text-gray-500 py-2">
                <Loader2 className="w-4 h-4 animate-spin" /> Confirming payment…
              </div>
            )}

            <p className="text-center text-xs text-gray-400 flex items-center justify-center gap-1">
              <Lock className="w-3 h-3" /> All payments are encrypted and secure
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Cart page ───────────────────────────────────────────────── */
export default function Cart() {
  const { user } = useAuth();
  const { format } = useCurrency();
  const { t } = useI18n();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showCheckout, setShowCheckout] = useState(false);
  const [successOrder, setSuccessOrder] = useState<any>(null);

  const { data: cart, isLoading } = useGetCart();
  const removeMutation = useRemoveFromCart();
  const clearMutation = useClearCart();

  const handleRemove = (productId: number) => {
    removeMutation.mutate(
      { productId },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
          toast({ title: "Item removed from cart" });
        },
      }
    );
  };

  const handleClear = () => {
    clearMutation.mutate(undefined, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
        toast({ title: "Cart cleared" });
      },
    });
  };

  const handleCheckoutClick = () => {
    if (!user) {
      toast({ title: "Please sign in to checkout", description: "You need an account to place an order." });
      navigate("/login");
      return;
    }
    setShowCheckout(true);
  };

  const handleOrderSuccess = (order: any) => {
    clearMutation.mutate(undefined, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
      },
    });
    setShowCheckout(false);
    setSuccessOrder(order);
  };

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-10 space-y-4">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-28 w-full rounded-xl" />
        <Skeleton className="h-28 w-full rounded-xl" />
      </div>
    );
  }

  const items: any[] = cart?.items ?? [];
  const subtotal: number = cart?.total ?? 0;
  const shipping = subtotal > 100 ? 0 : 9.99;
  const total = subtotal + shipping;

  if (items.length === 0) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16">
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm text-center">
          <ShoppingCart className="w-16 h-16 text-gray-200 mb-4" />
          <h2 className="text-xl font-bold text-gray-800 mb-1">{t("cart_empty")}</h2>
          <p className="text-gray-400 text-sm mb-6">{t("cart_empty_desc")}</p>
          <Link href="/products">
            <Button className="bg-orange-500 hover:bg-orange-600">{t("start_shopping")}</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <ShoppingCart className="w-6 h-6 text-orange-500" />
          {t("your_cart")}
          <span className="text-base font-medium text-gray-400">({items.length} {items.length === 1 ? t("item") : t("items")})</span>
        </h1>
        <button
          onClick={handleClear}
          disabled={clearMutation.isPending}
          className="text-sm text-gray-400 hover:text-red-500 flex items-center gap-1 transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
          {t("clear_cart")}
        </button>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Cart items */}
        <div className="md:col-span-2 space-y-3">
          {items.map((item: any) => {
            const product = item.product;
            const image = product?.images?.[0] ?? product?.image_url ?? null;
            const name = product?.title ?? product?.name ?? `Product #${item.product_id}`;
            const price = product?.price ?? 0;
            const lineTotal = item.line_total ?? price * item.quantity;

            return (
              <div key={item.product_id} className="flex gap-4 p-4 bg-white border border-gray-100 rounded-xl shadow-sm">
                <div className="w-20 h-20 rounded-lg bg-gray-100 overflow-hidden shrink-0 flex items-center justify-center">
                  {image ? (
                    <img src={image} alt={name} className="w-full h-full object-cover" />
                  ) : (
                    <Package className="w-8 h-8 text-gray-300" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <Link href={`/products/${item.product_id}`}>
                    <h3 className="font-semibold text-gray-900 hover:text-orange-500 transition-colors line-clamp-1">{name}</h3>
                  </Link>
                  <p className="text-sm text-gray-400 mt-0.5">{format(price)} × {item.quantity}</p>
                </div>
                <div className="flex flex-col items-end justify-between shrink-0">
                  <span className="font-bold text-gray-900">{format(lineTotal)}</span>
                  <button
                    onClick={() => handleRemove(item.product_id)}
                    disabled={removeMutation.isPending}
                    className="text-gray-300 hover:text-red-500 transition-colors"
                    title="Remove"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Order summary sidebar */}
        <div className="md:col-span-1">
          <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-5 sticky top-24">
            <h2 className="text-base font-bold text-gray-900 mb-4">{t("order_summary")}</h2>
            <div className="space-y-2.5 text-sm mb-5">
              <div className="flex justify-between text-gray-600">
                <span>{t("subtotal")}</span>
                <span>{format(subtotal)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>{t("shipping")}</span>
                <span>
                  {shipping === 0
                    ? <span className="text-green-600 font-medium">{t("free_shipping")}</span>
                    : format(shipping)}
                </span>
              </div>
              <div className="flex justify-between pt-3 border-t border-gray-100 font-bold text-base text-gray-900">
                <span>{t("total")}</span>
                <span className="text-orange-600">{format(total)}</span>
              </div>
            </div>
            <Button onClick={handleCheckoutClick} className="w-full h-12 bg-orange-500 hover:bg-orange-600 text-base font-semibold">
              {t("checkout")}
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
            <Link href="/products">
              <button className="w-full mt-3 text-sm text-gray-400 hover:text-gray-600 transition-colors">
                {t("continue_shopping")}
              </button>
            </Link>
          </div>
        </div>
      </div>

      {showCheckout && (
        <CheckoutModal
          items={items}
          rawSubtotal={subtotal}
          rawShipping={shipping}
          onClose={() => setShowCheckout(false)}
          onSuccess={handleOrderSuccess}
        />
      )}

      {successOrder && (
        <OrderSuccessModal
          order={successOrder}
          onClose={() => setSuccessOrder(null)}
        />
      )}
    </div>
  );
}
