import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import {
  Megaphone, Plus, Trash2, Eye, MousePointerClick, Globe, CheckCircle,
  Clock, XCircle, Package, TrendingUp, BarChart3, Image, AlignLeft,
  Layers, CreditCard, Calendar, Star,
} from "lucide-react";

const BASE = (import.meta as any).env.BASE_URL?.replace(/\/$/, "") ?? "";
const TOKEN = () => localStorage.getItem("token");

async function apiFetch(path: string, opts: RequestInit = {}) {
  const r = await fetch(`${BASE}/api${path}`, {
    ...opts,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${TOKEN()}`, ...(opts.headers ?? {}) },
  });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

type Pkg = { id: number; name: string; description: string; price: number; duration_days: number; max_ads: number; ad_types: string[]; placements: string[]; impressions_limit: number | null; features: string[]; is_active: boolean };
type Sub = { id: number; package_id: number; package_name: string; start_date: string; end_date: string; status: string; max_ads: number; ads_used: number; amount_paid: number };
type Campaign = { id: number; name: string; type: string; title: string; description: string; image_url: string; target_url: string; placement: string; status: string; impressions: number; clicks: number; start_date: string; end_date: string; created_at: string };

const STATUS_STYLES: Record<string, string> = {
  active: "bg-green-100 text-green-700",
  pending: "bg-yellow-100 text-yellow-700",
  rejected: "bg-red-100 text-red-700",
  paused: "bg-gray-100 text-gray-500",
};
const STATUS_ICONS: Record<string, React.ElementType> = {
  active: CheckCircle, pending: Clock, rejected: XCircle, paused: XCircle,
};

const AD_TYPE_ICONS: Record<string, React.ElementType> = {
  image: Image, text: AlignLeft, popup: Layers,
};

const PLACEMENT_LABELS: Record<string, string> = {
  homepage: "Homepage", product_listing: "Product Listing", product_detail: "Product Detail",
  cart: "Cart Page", sidebar: "Sidebar",
};

const emptyForm = () => ({ name: "", type: "image", title: "", description: "", image_url: "", target_url: "", placement: "homepage" });

export default function MyAds() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const qc = useQueryClient();

  const [tab, setTab] = useState<"my-ads" | "packages">("my-ads");
  const [createDialog, setCreateDialog] = useState(false);
  const [form, setForm] = useState(emptyForm());
  const [selectedSubId, setSelectedSubId] = useState<number | null>(null);
  const [statsId, setStatsId] = useState<number | null>(null);

  if (!user) { navigate("/login"); return null; }

  const { data: pkgData } = useQuery({ queryKey: ["ad-packages"], queryFn: () => apiFetch("/ad-packages") });
  const { data: subData, refetch: refetchSubs } = useQuery({ queryKey: ["advertiser/subscriptions"], queryFn: () => apiFetch("/advertiser/subscriptions") });
  const { data: campData, refetch: refetchCamps } = useQuery({ queryKey: ["advertiser/campaigns"], queryFn: () => apiFetch("/advertiser/campaigns") });
  const { data: statsData } = useQuery({
    queryKey: ["advertiser/campaigns", statsId, "stats"],
    queryFn: () => apiFetch(`/advertiser/campaigns/${statsId}/stats`),
    enabled: !!statsId,
  });

  const packages: Pkg[] = pkgData?.packages ?? [];
  const subscriptions: Sub[] = subData?.subscriptions ?? [];
  const campaigns: Campaign[] = campData?.campaigns ?? [];
  const activeSub = subscriptions[0] ?? null;

  const purchase = useMutation({
    mutationFn: (pkg_id: number) => apiFetch("/advertiser/purchase", { method: "POST", body: JSON.stringify({ package_id: pkg_id, payment_method: "card" }) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["advertiser/subscriptions"] });
      toast({ title: "Package purchased! You can now create ads." });
      setTab("my-ads");
    },
    onError: (e) => toast({ title: "Error", description: (e as Error).message, variant: "destructive" }),
  });

  const createCampaign = useMutation({
    mutationFn: (body: object) => apiFetch("/advertiser/campaigns", { method: "POST", body: JSON.stringify(body) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["advertiser/campaigns"] });
      qc.invalidateQueries({ queryKey: ["advertiser/subscriptions"] });
      setCreateDialog(false);
      setForm(emptyForm());
      toast({ title: "Ad created! It will go live after admin approval." });
    },
    onError: (e) => toast({ title: "Error", description: (e as Error).message, variant: "destructive" }),
  });

  const deleteCampaign = useMutation({
    mutationFn: (id: number) => apiFetch(`/advertiser/campaigns/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["advertiser/campaigns"] });
      qc.invalidateQueries({ queryKey: ["advertiser/subscriptions"] });
      toast({ title: "Ad deleted" });
    },
  });

  const submitCreate = () => {
    if (!activeSub) { toast({ title: "Please buy a package first", variant: "destructive" }); return; }
    if (!form.name || !form.type || !form.placement) { toast({ title: "Please fill all required fields", variant: "destructive" }); return; }
    createCampaign.mutate({ subscription_id: activeSub.id, ...form });
  };

  const availablePlacements = activeSub
    ? (packages.find((p) => p.id === activeSub.package_id)?.placements ?? Object.keys(PLACEMENT_LABELS))
    : Object.keys(PLACEMENT_LABELS);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <div className="bg-gradient-to-br from-orange-500 to-orange-600 text-white px-4 sm:px-8 py-10">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-3xl font-extrabold flex items-center gap-3">
            <Megaphone className="w-8 h-8" /> Advertise on NekSell
          </h1>
          <p className="text-orange-100 mt-2 text-sm max-w-xl">
            Reach thousands of buyers. Buy a package, create your ad, and go live after a quick review.
          </p>
          {activeSub && (
            <div className="mt-4 inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-xl text-sm font-medium">
              <Star className="w-4 h-4" />
              Active plan: <strong>{activeSub.package_name}</strong> · {activeSub.ads_used}/{activeSub.max_ads} ads used · expires {new Date(activeSub.end_date).toLocaleDateString()}
            </div>
          )}
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-8 py-8 space-y-6">
        {/* Tabs */}
        <div className="flex gap-1 bg-white p-1 rounded-xl w-fit border border-gray-100 shadow-sm">
          {[{ id: "my-ads", label: "My Ads" }, { id: "packages", label: "Browse Packages" }].map((t) => (
            <button key={t.id} onClick={() => setTab(t.id as any)} className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${tab === t.id ? "bg-orange-500 text-white shadow-sm" : "text-gray-500 hover:text-gray-800"}`}>
              {t.label}
            </button>
          ))}
        </div>

        {/* ── MY ADS TAB ── */}
        {tab === "my-ads" && (
          <div className="space-y-4">
            {/* Subscription info */}
            {activeSub ? (
              <div className="bg-white border border-gray-100 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 shadow-sm">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center border border-orange-100">
                    <Package className="w-6 h-6 text-orange-500" />
                  </div>
                  <div>
                    <p className="font-bold text-gray-900">{activeSub.package_name}</p>
                    <p className="text-sm text-gray-500">{activeSub.ads_used} of {activeSub.max_ads} ads used</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 flex-wrap">
                  <div className="w-40 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-orange-500 rounded-full transition-all" style={{ width: `${(activeSub.ads_used / activeSub.max_ads) * 100}%` }} />
                  </div>
                  <span className="text-xs text-gray-400 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> Expires {new Date(activeSub.end_date).toLocaleDateString()}
                  </span>
                  {activeSub.ads_used < activeSub.max_ads && (
                    <Button size="sm" className="bg-orange-500 hover:bg-orange-600 h-8" onClick={() => setCreateDialog(true)}>
                      <Plus className="w-3.5 h-3.5 mr-1" /> New Ad
                    </Button>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-orange-50 border border-orange-200 rounded-2xl p-8 text-center">
                <Megaphone className="w-12 h-12 text-orange-300 mx-auto mb-3" />
                <p className="font-semibold text-gray-800 text-lg mb-1">No active plan</p>
                <p className="text-sm text-gray-500 mb-4">Buy an advertising package to start showing your ads to buyers.</p>
                <Button onClick={() => setTab("packages")} className="bg-orange-500 hover:bg-orange-600">Browse Packages</Button>
              </div>
            )}

            {/* Campaign list */}
            {campaigns.length === 0 ? (
              activeSub && (
                <div className="text-center py-12 text-gray-400">
                  <Layers className="w-10 h-10 mx-auto mb-3 opacity-30" />
                  <p>No ads yet. Create your first ad!</p>
                </div>
              )
            ) : (
              <div className="space-y-3">
                {campaigns.map((c) => {
                  const Icon = STATUS_ICONS[c.status] ?? Clock;
                  const TypeIcon = AD_TYPE_ICONS[c.type] ?? Image;
                  const ctr = c.impressions > 0 ? ((c.clicks / c.impressions) * 100).toFixed(2) : "0";
                  const isExpanded = statsId === c.id;
                  return (
                    <Card key={c.id} className="p-4 sm:p-5">
                      <div className="flex flex-wrap items-start gap-4">
                        <div className="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center border border-gray-100 shrink-0">
                          <TypeIcon className="w-6 h-6 text-gray-500" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-semibold text-gray-900">{c.name}</p>
                            <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full capitalize ${STATUS_STYLES[c.status] ?? "bg-gray-100 text-gray-600"}`}>
                              <Icon className="w-3 h-3" />{c.status}
                            </span>
                            <Badge variant="outline" className="text-xs capitalize">{c.type}</Badge>
                          </div>
                          <p className="text-sm text-gray-500 mt-0.5">{PLACEMENT_LABELS[c.placement] ?? c.placement} · {c.title || c.description || "—"}</p>

                          {/* Stats row */}
                          <div className="flex flex-wrap gap-4 mt-3">
                            <div className="text-center">
                              <p className="text-lg font-bold text-gray-800">{c.impressions.toLocaleString()}</p>
                              <p className="text-xs text-gray-400 flex items-center gap-0.5"><Eye className="w-3 h-3" /> Impressions</p>
                            </div>
                            <div className="text-center">
                              <p className="text-lg font-bold text-gray-800">{c.clicks.toLocaleString()}</p>
                              <p className="text-xs text-gray-400 flex items-center gap-0.5"><MousePointerClick className="w-3 h-3" /> Clicks</p>
                            </div>
                            <div className="text-center">
                              <p className="text-lg font-bold text-orange-600">{ctr}%</p>
                              <p className="text-xs text-gray-400">CTR</p>
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-2 shrink-0 flex-wrap">
                          <Button variant="outline" size="sm" className="h-8 text-xs" onClick={() => setStatsId(isExpanded ? null : c.id)}>
                            <BarChart3 className="w-3.5 h-3.5 mr-1" /> {isExpanded ? "Hide" : "Stats"}
                          </Button>
                          <Button variant="ghost" size="sm" className="h-8 text-red-400 hover:text-red-600 hover:bg-red-50" onClick={() => deleteCampaign.mutate(c.id)}>
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </div>

                      {/* Expanded stats */}
                      {isExpanded && statsData && (
                        <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 flex items-center gap-1">
                              <Globe className="w-3.5 h-3.5" /> Top Countries
                            </p>
                            {statsData.countries.length === 0 ? (
                              <p className="text-xs text-gray-400">No country data yet</p>
                            ) : statsData.countries.map((row: any) => (
                              <div key={row.country} className="flex items-center gap-2 mb-1.5">
                                <p className="text-xs text-gray-600 w-20 shrink-0">{row.country ?? "Unknown"}</p>
                                <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                  <div className="h-full bg-orange-400 rounded-full" style={{ width: `${Math.min(100, (row.count / (statsData.countries[0]?.count || 1)) * 100)}%` }} />
                                </div>
                                <span className="text-xs text-gray-500 shrink-0">{row.count}</span>
                              </div>
                            ))}
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 flex items-center gap-1">
                              <TrendingUp className="w-3.5 h-3.5" /> Daily Performance (30 days)
                            </p>
                            {statsData.daily.length === 0 ? (
                              <p className="text-xs text-gray-400">No data yet</p>
                            ) : (
                              <div className="space-y-1">
                                {statsData.daily.slice(-7).map((row: any) => (
                                  <div key={`${row.date}-${row.event_type}`} className="flex items-center gap-2 text-xs text-gray-600">
                                    <span className="w-20 text-gray-400">{new Date(row.date).toLocaleDateString("en", { month: "short", day: "numeric" })}</span>
                                    <Badge variant="outline" className="text-[10px] capitalize px-1.5 py-0">{row.event_type}</Badge>
                                    <span className="font-medium">{row.count}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ── PACKAGES TAB ── */}
        {tab === "packages" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {packages.map((p, i) => {
              const isPopular = i === 1;
              return (
                <Card key={p.id} className={`p-6 flex flex-col relative ${isPopular ? "border-2 border-orange-500 shadow-lg" : ""}`}>
                  {isPopular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <span className="bg-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full">Most Popular</span>
                    </div>
                  )}
                  <div className="w-11 h-11 bg-orange-50 rounded-xl flex items-center justify-center border border-orange-100 mb-4">
                    <Package className={`w-5 h-5 ${isPopular ? "text-orange-500" : "text-gray-500"}`} />
                  </div>
                  <h3 className="font-extrabold text-gray-900 text-xl">{p.name}</h3>
                  <p className="text-3xl font-extrabold text-orange-600 mt-2">${p.price}</p>
                  <p className="text-xs text-gray-400 mb-1">{p.duration_days} days · up to {p.max_ads} ad{p.max_ads > 1 ? "s" : ""}</p>
                  {p.impressions_limit && <p className="text-xs text-gray-400 mb-3">Up to {p.impressions_limit.toLocaleString()} impressions</p>}
                  <p className="text-sm text-gray-500 mb-4">{p.description}</p>
                  <ul className="space-y-2 flex-1 mb-5">
                    {p.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm text-gray-600">
                        <CheckCircle className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />{f}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto">
                    <p className="text-xs text-gray-400 mb-2 font-medium">Placements:</p>
                    <div className="flex flex-wrap gap-1 mb-4">
                      {p.placements.map((pl) => <span key={pl} className="text-[10px] bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full capitalize">{pl.replace("_", " ")}</span>)}
                    </div>
                    <Button
                      className={`w-full ${isPopular ? "bg-orange-500 hover:bg-orange-600" : ""}`}
                      variant={isPopular ? "default" : "outline"}
                      onClick={() => purchase.mutate(p.id)}
                      disabled={purchase.isPending}
                    >
                      <CreditCard className="w-4 h-4 mr-2" />
                      {purchase.isPending ? "Purchasing…" : "Buy Now"}
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Create Ad Dialog ── */}
      <Dialog open={createDialog} onOpenChange={setCreateDialog}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Create New Ad</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Campaign Name *</Label>
              <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="e.g. Summer Sale Campaign" />
            </div>

            <div className="space-y-1.5">
              <Label>Ad Type *</Label>
              <div className="grid grid-cols-3 gap-2">
                {["image", "text", "popup"].map((t) => {
                  const Icon = AD_TYPE_ICONS[t];
                  return (
                    <button key={t} type="button" onClick={() => setForm((f) => ({ ...f, type: t }))} className={`p-3 rounded-xl border-2 flex flex-col items-center gap-1.5 text-sm font-medium capitalize transition-all ${form.type === t ? "border-orange-500 bg-orange-50 text-orange-700" : "border-gray-200 text-gray-500 hover:border-gray-300"}`}>
                      <Icon className="w-5 h-5" />{t}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Placement *</Label>
              <select value={form.placement} onChange={(e) => setForm((f) => ({ ...f, placement: e.target.value }))} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300 bg-white">
                {availablePlacements.map((p) => <option key={p} value={p}>{PLACEMENT_LABELS[p] ?? p}</option>)}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label>Headline / Title</Label>
              <Input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="Catchy headline for your ad" />
            </div>

            <div className="space-y-1.5">
              <Label>Body Text {form.type === "text" ? "*" : ""}</Label>
              <Textarea rows={3} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder="Your ad message here…" />
            </div>

            {form.type !== "text" && (
              <div className="space-y-1.5">
                <Label>Image URL {form.type === "image" ? "*" : ""}</Label>
                <Input value={form.image_url} onChange={(e) => setForm((f) => ({ ...f, image_url: e.target.value }))} placeholder="https://example.com/banner.jpg" />
                {form.image_url && <img src={form.image_url} alt="preview" className="mt-2 w-full max-h-32 object-cover rounded-lg border border-gray-100" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />}
              </div>
            )}

            <div className="space-y-1.5">
              <Label>Target URL (click destination)</Label>
              <Input value={form.target_url} onChange={(e) => setForm((f) => ({ ...f, target_url: e.target.value }))} placeholder="https://yourstore.com/sale" />
            </div>

            {activeSub && (
              <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 text-xs text-blue-700">
                ℹ️ Your ad will be reviewed by our team and go live within 24 hours after approval.
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateDialog(false)}>Cancel</Button>
            <Button disabled={!form.name || createCampaign.isPending} onClick={submitCreate} className="bg-orange-500 hover:bg-orange-600">
              {createCampaign.isPending ? "Creating…" : "Submit Ad"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
