import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import {
  CheckCircle, Crown, Star, Zap, AlertCircle, Calendar, Package,
  Loader2, XCircle, ArrowRight, History, ShoppingBag,
} from "lucide-react";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
const token = () => localStorage.getItem("token") ?? "";
const h = () => ({ "Content-Type": "application/json", Authorization: `Bearer ${token()}` });

type Plan = {
  id: number; name: string; slug: string; description: string | null;
  price: number; currency: string; interval: string;
  features: string[]; max_products: number | null; commission_rate: number | null;
  badge: string | null; trial_days: number; sort_order: number;
};

type Membership = {
  id: number; plan_id: number; plan_name: string; status: string;
  start_date: string; end_date: string; amount_paid: number; currency: string;
  auto_renew: boolean; cancelled_at?: string | null;
};

const PLAN_COLORS: Record<string, { gradient: string; icon: React.ReactNode; border: string; ring: string }> = {
  starter:      { gradient: "from-gray-50 to-gray-100",     icon: <Package className="w-5 h-5 text-gray-500" />,   border: "border-gray-200",   ring: "ring-gray-300" },
  basic:        { gradient: "from-blue-50 to-blue-100",     icon: <Package className="w-5 h-5 text-blue-500" />,   border: "border-blue-200",   ring: "ring-blue-300" },
  professional: { gradient: "from-orange-50 to-orange-100", icon: <Star className="w-5 h-5 text-orange-500" />,    border: "border-orange-300", ring: "ring-orange-400" },
  business:     { gradient: "from-purple-50 to-purple-100", icon: <Zap className="w-5 h-5 text-purple-500" />,     border: "border-purple-300", ring: "ring-purple-400" },
  enterprise:   { gradient: "from-yellow-50 to-amber-100",  icon: <Crown className="w-5 h-5 text-yellow-600" />,   border: "border-yellow-400", ring: "ring-yellow-500" },
};

function planStyle(slug: string) {
  return PLAN_COLORS[slug] ?? PLAN_COLORS.basic;
}

const STATUS_BADGE: Record<string, string> = {
  active:    "bg-green-100 text-green-700 border-green-200",
  cancelled: "bg-red-100 text-red-600 border-red-200",
  expired:   "bg-gray-100 text-gray-500 border-gray-200",
};

export default function SellerMembership() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [confirmPlan, setConfirmPlan] = useState<Plan | null>(null);
  const [showHistory, setShowHistory] = useState(false);

  const { data: plansData } = useQuery<{ plans: Plan[] }>({
    queryKey: ["membership-plans-public"],
    queryFn: () => fetch(`${BASE}/api/membership/plans`).then(r => r.json()),
  });

  const { data: membershipData, isLoading } = useQuery<{ membership: Membership | null }>({
    queryKey: ["seller-membership"],
    queryFn: () => fetch(`${BASE}/api/seller/membership`, { headers: h() }).then(r => r.json()),
  });

  const { data: historyData } = useQuery<{ history: Membership[] }>({
    queryKey: ["seller-membership-history"],
    queryFn: () => fetch(`${BASE}/api/seller/membership/history`, { headers: h() }).then(r => r.json()),
    enabled: showHistory,
  });

  const subscribe = useMutation({
    mutationFn: (plan_id: number) =>
      fetch(`${BASE}/api/seller/membership/subscribe`, {
        method: "POST",
        headers: h(),
        body: JSON.stringify({ plan_id, payment_method: "wallet" }),
      }).then(r => r.json()),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["seller-membership"] });
      qc.invalidateQueries({ queryKey: ["seller/products"] });
      toast({ title: "🎉 Membership activated!", description: "Your plan is now active. You can start listing products." });
      setConfirmPlan(null);
    },
    onError: () => toast({ title: "Error", description: "Could not activate plan.", variant: "destructive" }),
  });

  const cancel = useMutation({
    mutationFn: () =>
      fetch(`${BASE}/api/seller/membership/cancel`, { method: "PUT", headers: h() }).then(r => r.json()),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["seller-membership"] });
      qc.invalidateQueries({ queryKey: ["seller/products"] });
      toast({ title: "Membership cancelled" });
    },
  });

  const membership = membershipData?.membership ?? null;
  const plans = plansData?.plans ?? [];
  const history = historyData?.history ?? [];
  const daysLeft = membership
    ? Math.max(0, Math.ceil((new Date(membership.end_date).getTime() - Date.now()) / 86400000))
    : 0;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Crown className="w-6 h-6 text-orange-500" /> Membership Plans
        </h1>
        <p className="text-gray-500 mt-1">Choose a plan to start listing products and growing your store.</p>
      </div>

      {/* Current membership status */}
      {isLoading ? (
        <div className="h-24 bg-muted animate-pulse rounded-2xl" />
      ) : membership ? (
        <div className="bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200 rounded-2xl p-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-orange-500 flex items-center justify-center shadow-md shrink-0">
                <Crown className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="font-bold text-gray-900 text-lg">{membership.plan_name}</h2>
                  <Badge className="bg-green-100 text-green-700 border-green-200">Active</Badge>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-sm text-gray-600">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    Expires {new Date(membership.end_date).toLocaleDateString()}
                  </span>
                  <span className={`font-semibold ${daysLeft <= 7 ? "text-red-600" : "text-gray-700"}`}>
                    {daysLeft} days left
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Link href="/seller/products">
                <button className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold bg-orange-500 text-white hover:bg-orange-600 transition-colors shadow-sm">
                  <ShoppingBag className="w-4 h-4" />
                  List Products
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </Link>
              <Button
                variant="outline"
                size="sm"
                onClick={() => cancel.mutate()}
                disabled={cancel.isPending}
                className="border-red-200 text-red-600 hover:bg-red-50"
              >
                {cancel.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <XCircle className="w-4 h-4 mr-1" />}
                Cancel
              </Button>
            </div>
          </div>

          {/* Quick stats */}
          <div className="mt-4 grid grid-cols-3 gap-3">
            {[
              { label: "Plan type", value: membership.plan_name },
              { label: "Paid", value: membership.amount_paid === 0 ? "Free" : `$${membership.amount_paid}/${membership.currency}` },
              { label: "Renewal", value: membership.auto_renew ? "Auto-renew on" : "Manual" },
            ].map((s) => (
              <div key={s.label} className="bg-white/70 rounded-xl p-3 text-center">
                <p className="text-xs text-gray-400 mb-0.5">{s.label}</p>
                <p className="text-sm font-semibold text-gray-800">{s.value}</p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-amber-800">No active membership</p>
            <p className="text-sm text-amber-600 mt-0.5">
              Subscribe to a plan below to start listing products. The Starter plan is completely free.
            </p>
          </div>
        </div>
      )}

      {/* Plans grid */}
      <div>
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Available Plans</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {plans.map((plan) => {
            const style = planStyle(plan.slug);
            const isCurrent = membership?.plan_id === plan.id && membership?.status === "active";
            return (
              <div
                key={plan.id}
                className={`relative rounded-2xl border-2 ${style.border} bg-gradient-to-b ${style.gradient} p-6 flex flex-col transition-all hover:-translate-y-0.5 hover:shadow-lg ${isCurrent ? `ring-2 ${style.ring}` : ""}`}
              >
                {plan.badge && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-orange-500 text-white text-xs font-bold rounded-full shadow whitespace-nowrap">
                    {plan.badge}
                  </div>
                )}
                {isCurrent && (
                  <div className="absolute -top-3 right-4 px-3 py-1 bg-green-500 text-white text-xs font-bold rounded-full shadow">
                    ✓ Current
                  </div>
                )}

                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center shrink-0">
                    {style.icon}
                  </div>
                  <h3 className="font-bold text-gray-900 text-base">{plan.name}</h3>
                </div>

                <div className="mb-4">
                  <span className="text-3xl font-extrabold text-gray-900">
                    {plan.price === 0 ? "Free" : `$${plan.price}`}
                  </span>
                  {plan.price > 0 && <span className="text-gray-500 text-sm ml-1">/{plan.interval}</span>}
                </div>

                {plan.description && <p className="text-sm text-gray-500 mb-4 leading-relaxed">{plan.description}</p>}

                <ul className="space-y-2 mb-6 flex-1">
                  {(plan.features ?? []).map((f, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                      <CheckCircle className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                      {f}
                    </li>
                  ))}
                  {plan.max_products !== null && (
                    <li className="flex items-start gap-2 text-sm text-gray-700">
                      <CheckCircle className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                      Up to {plan.max_products} products
                    </li>
                  )}
                  {plan.commission_rate !== null && (
                    <li className="flex items-start gap-2 text-sm text-gray-700">
                      <CheckCircle className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                      {plan.commission_rate}% platform commission
                    </li>
                  )}
                </ul>

                {plan.trial_days > 0 && (
                  <p className="text-xs text-center text-green-600 mb-3 font-semibold">
                    ✓ {plan.trial_days}-day free trial
                  </p>
                )}

                <Button
                  className={`w-full font-semibold ${isCurrent ? "" : "bg-orange-500 hover:bg-orange-600 text-white"}`}
                  variant={isCurrent ? "outline" : "default"}
                  disabled={isCurrent || subscribe.isPending}
                  onClick={() => setConfirmPlan(plan)}
                >
                  {isCurrent ? "Current Plan" : membership ? "Switch to this plan" : plan.price === 0 ? "Get Started — Free" : "Get Started"}
                </Button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Membership history */}
      <div>
        <button
          onClick={() => setShowHistory((v) => !v)}
          className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-800 transition-colors"
        >
          <History className="w-4 h-4" />
          {showHistory ? "Hide" : "Show"} membership history
        </button>

        {showHistory && (
          <div className="mt-4 space-y-3">
            {history.length === 0 ? (
              <Card className="p-6 text-center text-sm text-muted-foreground">No membership history yet.</Card>
            ) : (
              history.map((m) => (
                <Card key={m.id} className="p-4">
                  <CardContent className="p-0">
                    <div className="flex items-center justify-between gap-4 flex-wrap">
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-gray-800">{m.plan_name}</p>
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium border ${STATUS_BADGE[m.status] ?? "bg-gray-100 text-gray-500"}`}>
                            {m.status}
                          </span>
                        </div>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {new Date(m.start_date).toLocaleDateString()} – {new Date(m.end_date).toLocaleDateString()}
                          {m.cancelled_at && ` · Cancelled ${new Date(m.cancelled_at).toLocaleDateString()}`}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-gray-700">
                          {m.amount_paid === 0 ? "Free" : `$${m.amount_paid} ${m.currency}`}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        )}
      </div>

      {/* Confirmation dialog */}
      <Dialog open={!!confirmPlan} onOpenChange={() => setConfirmPlan(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {membership ? "Switch Membership Plan?" : "Activate Membership Plan?"}
            </DialogTitle>
          </DialogHeader>
          {confirmPlan && (
            <div className="space-y-4 pt-2">
              {membership && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-sm text-amber-700">
                  Your current <strong>{membership.plan_name}</strong> membership will be cancelled and replaced.
                </div>
              )}
              <div className="bg-gray-50 rounded-xl p-4 space-y-1">
                <p className="font-semibold text-gray-900">{confirmPlan.name}</p>
                <p className="text-2xl font-bold">
                  {confirmPlan.price === 0 ? (
                    <span>Free <span className="text-sm font-normal text-gray-500">forever</span></span>
                  ) : (
                    <span>${confirmPlan.price} <span className="text-sm font-normal text-gray-500">/{confirmPlan.interval}</span></span>
                  )}
                </p>
                {confirmPlan.price > 0 && (
                  <p className="text-xs text-gray-400">Amount will be deducted from your wallet balance.</p>
                )}
              </div>
              {!membership && confirmPlan.price === 0 && (
                <div className="bg-green-50 border border-green-200 rounded-xl p-3 text-sm text-green-700 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 shrink-0" />
                  After activating, you can immediately start listing up to {confirmPlan.max_products ?? "unlimited"} products.
                </div>
              )}
              <div className="flex gap-3">
                <Button variant="outline" className="flex-1" onClick={() => setConfirmPlan(null)}>
                  Cancel
                </Button>
                <Button
                  className="flex-1 bg-orange-500 hover:bg-orange-600 text-white"
                  disabled={subscribe.isPending}
                  onClick={() => subscribe.mutate(confirmPlan.id)}
                >
                  {subscribe.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                  Confirm & Activate
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
