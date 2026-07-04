import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import {
  Megaphone, Plus, Pencil, Trash2, CheckCircle, XCircle, Clock,
  Eye, MousePointerClick, DollarSign, BarChart3, Package, Layers,
  Globe, TrendingUp,
} from "lucide-react";

const TOKEN = () => localStorage.getItem("token");
const BASE = (import.meta as any).env.BASE_URL?.replace(/\/$/, "") ?? "";

async function apiFetch(path: string, opts: RequestInit = {}) {
  const r = await fetch(`${BASE}/api${path}`, {
    ...opts,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${TOKEN()}`, ...(opts.headers ?? {}) },
  });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

const AD_TYPES = ["image", "text", "popup"];
const PLACEMENTS = ["homepage", "product_listing", "product_detail", "cart", "sidebar"];
const STATUS_COLORS: Record<string, string> = {
  active: "bg-green-100 text-green-700",
  pending: "bg-yellow-100 text-yellow-700",
  rejected: "bg-red-100 text-red-700",
  paused: "bg-gray-100 text-gray-600",
  expired: "bg-gray-100 text-gray-400",
};
const STATUS_ICONS: Record<string, React.ElementType> = {
  active: CheckCircle,
  pending: Clock,
  rejected: XCircle,
  paused: XCircle,
};

type Pkg = { id: number; name: string; description: string; price: number; duration_days: number; max_ads: number; ad_types: string[]; placements: string[]; impressions_limit: number | null; features: string[]; is_active: boolean; sort_order: number };
type Campaign = { id: number; name: string; type: string; title: string; description: string; image_url: string; target_url: string; placement: string; status: string; impressions: number; clicks: number; start_date: string; end_date: string; created_at: string; advertiser?: { name: string; email: string } };
type Stats = { totals: { total_campaigns: string; total_impressions: string; total_clicks: string; total_revenue: string }; status_counts: { status: string; count: string }[]; recent_revenue: string; top_campaigns: Campaign[] };

const emptyPkg = (): Partial<Pkg> => ({ name: "", description: "", price: 49, duration_days: 30, max_ads: 3, ad_types: ["image", "text"], placements: ["homepage", "product_listing"], impressions_limit: null, features: ["3 active ads", "Homepage placement"], is_active: true, sort_order: 0 });

export default function AdminAdvertising() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [tab, setTab] = useState<"packages" | "campaigns" | "stats">("campaigns");
  const [pkgDialog, setPkgDialog] = useState<{ open: boolean; pkg?: Pkg }>({ open: false });
  const [deletePkg, setDeletePkg] = useState<Pkg | null>(null);
  const [form, setForm] = useState<Partial<Pkg>>(emptyPkg());

  const { data: pkgData } = useQuery({ queryKey: ["admin/ad-packages"], queryFn: () => apiFetch("/admin/ad-packages") });
  const { data: campData } = useQuery({ queryKey: ["admin/advertising/campaigns"], queryFn: () => apiFetch("/admin/advertising/campaigns") });
  const { data: statsData } = useQuery({ queryKey: ["admin/advertising/stats"], queryFn: () => apiFetch("/admin/advertising/stats") });

  const packages: Pkg[] = pkgData?.packages ?? [];
  const campaigns: Campaign[] = campData?.campaigns ?? [];
  const stats: Stats | null = statsData ?? null;

  const savePkg = useMutation({
    mutationFn: (body: Partial<Pkg>) => pkgDialog.pkg
      ? apiFetch(`/admin/ad-packages/${pkgDialog.pkg.id}`, { method: "PUT", body: JSON.stringify(body) })
      : apiFetch("/admin/ad-packages", { method: "POST", body: JSON.stringify(body) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin/ad-packages"] }); setPkgDialog({ open: false }); toast({ title: pkgDialog.pkg ? "Package updated" : "Package created" }); },
    onError: (e) => toast({ title: "Error", description: (e as Error).message, variant: "destructive" }),
  });

  const removePkg = useMutation({
    mutationFn: (id: number) => apiFetch(`/admin/ad-packages/${id}`, { method: "DELETE" }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin/ad-packages"] }); setDeletePkg(null); toast({ title: "Package deleted" }); },
  });

  const updateCampaign = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) => apiFetch(`/admin/advertising/campaigns/${id}`, { method: "PATCH", body: JSON.stringify({ status }) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin/advertising/campaigns"] }); qc.invalidateQueries({ queryKey: ["admin/advertising/stats"] }); toast({ title: "Campaign updated" }); },
    onError: (e) => toast({ title: "Error", description: (e as Error).message, variant: "destructive" }),
  });

  const openCreate = () => { setForm(emptyPkg()); setPkgDialog({ open: true }); };
  const openEdit = (p: Pkg) => { setForm({ ...p }); setPkgDialog({ open: true, pkg: p }); };

  const toggleType = (t: string) => setForm((f) => ({ ...f, ad_types: f.ad_types?.includes(t) ? f.ad_types.filter((x) => x !== t) : [...(f.ad_types ?? []), t] }));
  const togglePlacement = (p: string) => setForm((f) => ({ ...f, placements: f.placements?.includes(p) ? f.placements.filter((x) => x !== p) : [...(f.placements ?? []), p] }));

  const pending = campaigns.filter((c) => c.status === "pending");
  const active = campaigns.filter((c) => c.status === "active");

  const ctr = stats ? (Number(stats.totals.total_clicks) / Math.max(Number(stats.totals.total_impressions), 1) * 100).toFixed(2) : "0";

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Megaphone className="w-6 h-6 text-orange-500" /> Advertising
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">Manage ad packages, campaigns, and platform analytics</p>
        </div>
        {tab === "packages" && (
          <Button onClick={openCreate} className="bg-orange-500 hover:bg-orange-600">
            <Plus className="w-4 h-4 mr-2" /> New Package
          </Button>
        )}
      </div>

      {/* Stats cards */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Total Revenue", value: `$${Number(stats.totals.total_revenue).toFixed(2)}`, icon: DollarSign, color: "text-green-600" },
            { label: "Total Campaigns", value: stats.totals.total_campaigns, icon: Layers, color: "text-blue-600" },
            { label: "Total Impressions", value: Number(stats.totals.total_impressions).toLocaleString(), icon: Eye, color: "text-purple-600" },
            { label: "Avg CTR", value: `${ctr}%`, icon: MousePointerClick, color: "text-orange-600" },
          ].map((s) => (
            <Card key={s.label} className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center border border-gray-100">
                  <s.icon className={`w-5 h-5 ${s.color}`} />
                </div>
                <div>
                  <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
                  <p className="text-xs text-gray-500">{s.label}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit">
        {[
          { id: "campaigns", label: "Campaigns", count: campaigns.length },
          { id: "packages", label: "Packages", count: packages.length },
          { id: "stats", label: "Analytics" },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as any)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${tab === t.id ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
          >
            {t.label}
            {t.count !== undefined && (
              <span className={`text-xs px-1.5 py-0.5 rounded-full ${tab === t.id ? "bg-orange-100 text-orange-600" : "bg-gray-200 text-gray-500"}`}>{t.count}</span>
            )}
          </button>
        ))}
      </div>

      {/* ── CAMPAIGNS TAB ── */}
      {tab === "campaigns" && (
        <div className="space-y-4">
          {pending.length > 0 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
              <p className="text-sm font-semibold text-yellow-800 mb-3 flex items-center gap-2">
                <Clock className="w-4 h-4" /> {pending.length} campaign{pending.length > 1 ? "s" : ""} awaiting approval
              </p>
              <div className="space-y-2">
                {pending.map((c) => (
                  <div key={c.id} className="flex items-center gap-3 bg-white rounded-lg p-3 border border-yellow-100 flex-wrap">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 text-sm truncate">{c.name}</p>
                      <p className="text-xs text-gray-500">{c.advertiser?.name ?? "Unknown"} · {c.type} · {c.placement}</p>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <Button size="sm" className="bg-green-600 hover:bg-green-700 h-8" onClick={() => updateCampaign.mutate({ id: c.id, status: "active" })}>
                        <CheckCircle className="w-3.5 h-3.5 mr-1" /> Approve
                      </Button>
                      <Button size="sm" variant="outline" className="border-red-200 text-red-600 hover:bg-red-50 h-8" onClick={() => updateCampaign.mutate({ id: c.id, status: "rejected" })}>
                        <XCircle className="w-3.5 h-3.5 mr-1" /> Reject
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Campaign</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Advertiser</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Type / Location</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Stats</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {campaigns.length === 0 ? (
                    <tr><td colSpan={6} className="text-center py-12 text-gray-400">No campaigns yet</td></tr>
                  ) : campaigns.map((c) => {
                    const Icon = STATUS_ICONS[c.status] ?? Clock;
                    return (
                      <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3">
                          <p className="font-medium text-gray-900">{c.name}</p>
                          <p className="text-xs text-gray-400 mt-0.5 truncate max-w-[200px]">{c.title ?? c.description ?? "—"}</p>
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-gray-700">{c.advertiser?.name ?? "—"}</p>
                          <p className="text-xs text-gray-400">{c.advertiser?.email ?? ""}</p>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant="outline" className="capitalize text-xs">{c.type}</Badge>
                          <p className="text-xs text-gray-400 mt-1 capitalize">{c.placement.replace("_", " ")}</p>
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-xs text-gray-600 flex items-center gap-1"><Eye className="w-3 h-3" />{c.impressions.toLocaleString()}</p>
                          <p className="text-xs text-gray-600 flex items-center gap-1 mt-0.5"><MousePointerClick className="w-3 h-3" />{c.clicks.toLocaleString()}</p>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full capitalize ${STATUS_COLORS[c.status] ?? "bg-gray-100 text-gray-600"}`}>
                            <Icon className="w-3 h-3" />{c.status}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1">
                            {c.status === "pending" && <>
                              <Button size="sm" variant="ghost" className="h-7 px-2 text-green-600 hover:bg-green-50 text-xs" onClick={() => updateCampaign.mutate({ id: c.id, status: "active" })}>Approve</Button>
                              <Button size="sm" variant="ghost" className="h-7 px-2 text-red-500 hover:bg-red-50 text-xs" onClick={() => updateCampaign.mutate({ id: c.id, status: "rejected" })}>Reject</Button>
                            </>}
                            {c.status === "active" && <Button size="sm" variant="ghost" className="h-7 px-2 text-gray-500 hover:bg-gray-100 text-xs" onClick={() => updateCampaign.mutate({ id: c.id, status: "paused" })}>Pause</Button>}
                            {c.status === "paused" && <Button size="sm" variant="ghost" className="h-7 px-2 text-green-600 hover:bg-green-50 text-xs" onClick={() => updateCampaign.mutate({ id: c.id, status: "active" })}>Resume</Button>}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ── PACKAGES TAB ── */}
      {tab === "packages" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {packages.map((p) => (
            <Card key={p.id} className={`p-5 flex flex-col ${!p.is_active ? "opacity-60" : ""}`}>
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center border border-orange-100">
                  <Package className="w-5 h-5 text-orange-500" />
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${p.is_active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                  {p.is_active ? "Active" : "Inactive"}
                </span>
              </div>
              <h3 className="font-bold text-gray-900 text-base">{p.name}</h3>
              <p className="text-2xl font-extrabold text-orange-600 mt-1">${p.price}<span className="text-sm font-normal text-gray-400">/{p.duration_days}d</span></p>
              <p className="text-xs text-gray-500 mt-1 mb-3">{p.description}</p>
              <ul className="space-y-1.5 flex-1 mb-4">
                {p.features.map((f) => (
                  <li key={f} className="flex items-center gap-1.5 text-xs text-gray-600">
                    <CheckCircle className="w-3.5 h-3.5 text-green-500 shrink-0" />{f}
                  </li>
                ))}
              </ul>
              <div className="flex items-center gap-2 mt-auto pt-3 border-t border-gray-100">
                <Button variant="outline" size="sm" className="flex-1 h-8" onClick={() => openEdit(p)}>
                  <Pencil className="w-3.5 h-3.5 mr-1" /> Edit
                </Button>
                <Button variant="ghost" size="sm" className="h-8 text-red-400 hover:text-red-600 hover:bg-red-50" onClick={() => setDeletePkg(p)}>
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </Card>
          ))}
          <button onClick={openCreate} className="border-2 border-dashed border-gray-200 rounded-xl p-5 flex flex-col items-center justify-center gap-2 text-gray-400 hover:border-orange-300 hover:text-orange-500 transition-all min-h-[200px]">
            <Plus className="w-6 h-6" />
            <span className="text-sm font-medium">Add Package</span>
          </button>
        </div>
      )}

      {/* ── ANALYTICS TAB ── */}
      {tab === "stats" && stats && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            <Card className="p-5">
              <p className="text-xs text-gray-500 mb-1 flex items-center gap-1"><DollarSign className="w-3.5 h-3.5" /> Revenue (last 30 days)</p>
              <p className="text-2xl font-bold text-green-600">${Number(stats.recent_revenue).toFixed(2)}</p>
            </Card>
            {stats.status_counts.map((s) => (
              <Card key={s.status} className="p-5">
                <p className="text-xs text-gray-500 mb-1 capitalize">{s.status} campaigns</p>
                <p className={`text-2xl font-bold ${STATUS_COLORS[s.status]?.split(" ")[1] ?? "text-gray-800"}`}>{s.count}</p>
              </Card>
            ))}
          </div>

          {stats.top_campaigns.length > 0 && (
            <Card className="p-5">
              <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-orange-500" /> Top Campaigns by Impressions
              </h3>
              <div className="space-y-3">
                {stats.top_campaigns.map((c) => (
                  <div key={c.id} className="flex items-center gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-gray-800 truncate">{c.name}</p>
                        <Badge variant="outline" className="text-xs capitalize shrink-0">{c.type}</Badge>
                      </div>
                      <div className="mt-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-orange-400 rounded-full" style={{ width: `${Math.min(100, (c.impressions / (stats.top_campaigns[0]?.impressions || 1)) * 100)}%` }} />
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-semibold text-gray-700">{c.impressions.toLocaleString()}</p>
                      <p className="text-xs text-gray-400">{c.clicks} clicks</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      )}

      {/* ── Package Dialog ── */}
      <Dialog open={pkgDialog.open} onOpenChange={(o) => setPkgDialog({ open: o })}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{pkgDialog.pkg ? "Edit Package" : "Create Package"}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5 col-span-2">
                <Label>Package Name *</Label>
                <Input value={form.name ?? ""} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="e.g. Growth" />
              </div>
              <div className="space-y-1.5 col-span-2">
                <Label>Description</Label>
                <Input value={form.description ?? ""} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <Label>Price ($) *</Label>
                <Input type="number" min="0" step="0.01" value={form.price ?? 49} onChange={(e) => setForm((f) => ({ ...f, price: Number(e.target.value) }))} />
              </div>
              <div className="space-y-1.5">
                <Label>Duration (days)</Label>
                <Input type="number" min="1" value={form.duration_days ?? 30} onChange={(e) => setForm((f) => ({ ...f, duration_days: Number(e.target.value) }))} />
              </div>
              <div className="space-y-1.5">
                <Label>Max Ads</Label>
                <Input type="number" min="1" value={form.max_ads ?? 1} onChange={(e) => setForm((f) => ({ ...f, max_ads: Number(e.target.value) }))} />
              </div>
              <div className="space-y-1.5">
                <Label>Impressions Limit (blank = unlimited)</Label>
                <Input type="number" min="0" value={form.impressions_limit ?? ""} onChange={(e) => setForm((f) => ({ ...f, impressions_limit: e.target.value ? Number(e.target.value) : null }))} placeholder="Unlimited" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Ad Types Allowed</Label>
              <div className="flex flex-wrap gap-2">
                {AD_TYPES.map((t) => (
                  <button key={t} type="button" onClick={() => toggleType(t)} className={`px-3 py-1.5 text-xs font-medium rounded-lg border-2 capitalize transition-all ${form.ad_types?.includes(t) ? "border-orange-500 bg-orange-50 text-orange-700" : "border-gray-200 text-gray-500 hover:border-gray-300"}`}>
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Allowed Placements</Label>
              <div className="flex flex-wrap gap-2">
                {PLACEMENTS.map((p) => (
                  <button key={p} type="button" onClick={() => togglePlacement(p)} className={`px-3 py-1.5 text-xs font-medium rounded-lg border-2 capitalize transition-all ${form.placements?.includes(p) ? "border-orange-500 bg-orange-50 text-orange-700" : "border-gray-200 text-gray-500 hover:border-gray-300"}`}>
                    {p.replace("_", " ")}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Features (one per line)</Label>
              <Textarea
                rows={4}
                value={(form.features ?? []).join("\n")}
                onChange={(e) => setForm((f) => ({ ...f, features: e.target.value.split("\n").filter(Boolean) }))}
                placeholder="3 active ads&#10;Up to 20,000 impressions&#10;All placements"
              />
            </div>
            <div className="flex items-center justify-between py-1">
              <Label>Active (visible to advertisers)</Label>
              <Switch checked={form.is_active !== false} onCheckedChange={(v) => setForm((f) => ({ ...f, is_active: v }))} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPkgDialog({ open: false })}>Cancel</Button>
            <Button disabled={!form.name || savePkg.isPending} onClick={() => savePkg.mutate(form)} className="bg-orange-500 hover:bg-orange-600">
              {savePkg.isPending ? "Saving…" : "Save Package"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Delete pkg dialog ── */}
      <AlertDialog open={!!deletePkg} onOpenChange={(o) => !o && setDeletePkg(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete package?</AlertDialogTitle>
            <AlertDialogDescription>This will remove the "{deletePkg?.name}" package. Existing subscriptions won't be affected.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => deletePkg && removePkg.mutate(deletePkg.id)} className="bg-red-600 hover:bg-red-700">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
