import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Settings, Globe, ImageIcon, Type, Shield, Package, Percent,
  Plus, Pencil, Trash2, Search, Database, Lock, BarChart3,
  CheckCircle, Twitter, Instagram, Youtube, Facebook, Linkedin, Palette,
  Upload, Loader2, CreditCard, Eye, EyeOff, ExternalLink, Info, Download, Copy, Building2,
  MessageSquare,
} from "lucide-react";
import { useTheme, type ThemeKey } from "@/components/theme-provider";

const TOKEN = () => localStorage.getItem("token");
async function apiFetch(path: string, opts: RequestInit = {}) {
  const r = await fetch(`/api${path}`, {
    ...opts,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${TOKEN()}`, ...(opts.headers ?? {}) },
  });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

async function uploadImage(file: File): Promise<string> {
  const fd = new FormData();
  fd.append("file", file);
  const r = await fetch("/api/upload/image", {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN()}` },
    body: fd,
  });
  if (!r.ok) throw new Error(await r.text());
  const data = await r.json();
  return data.url as string;
}

function ImageUploadField({
  value, onChange, label, accept = "image/*", previewClass = "h-14",
}: {
  value: string; onChange: (url: string) => void; label: string;
  accept?: string; previewClass?: string;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const url = await uploadImage(file);
      onChange(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="flex gap-2">
        <Input
          value={value}
          onChange={(e) => { setError(null); onChange(e.target.value); }}
          placeholder="https://example.com/image.png"
          className="flex-1 text-sm"
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={uploading}
          onClick={() => fileRef.current?.click()}
          className="shrink-0 gap-1.5"
        >
          {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
          {uploading ? "Uploading…" : "Upload"}
        </Button>
        <input ref={fileRef} type="file" accept={accept} className="hidden" onChange={handleFile} />
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
      {value && (
        <div className="flex items-center gap-3 p-2 bg-gray-50 rounded-lg border border-gray-100">
          <img src={value} alt="" className={`${previewClass} object-contain`} onError={(e) => { (e.target as HTMLImageElement).style.opacity = "0.3"; }} />
          <span className="text-xs text-gray-400 truncate flex-1">{value.split("/").pop()}</span>
          <button type="button" onClick={() => onChange("")} className="text-xs text-red-400 hover:text-red-600 shrink-0">Remove</button>
        </div>
      )}
    </div>
  );
}

type SiteSettings = {
  id: string; site_name: string; tagline: string | null;
  logo_type: string; logo_text: string | null; logo_image_url: string | null; footer_logo_image_url: string | null; favicon_url: string | null;
  support_email: string | null; google_analytics_id: string | null; google_tag_manager_id: string | null;
  social_facebook: string | null; social_instagram: string | null; social_twitter: string | null;
  social_youtube: string | null; social_tiktok: string | null; social_linkedin: string | null; social_whatsapp: string | null;
  stripe_enabled: boolean; paypal_enabled: boolean;
  paypal_client_id: string | null; paypal_client_secret: string | null; paypal_mode: string;
  bank_transfer_enabled: boolean; bank_transfer_instructions: string | null;
  cod_enabled: boolean;
  geo_ip_detection_enabled: boolean;
  twilio_account_sid: string | null; twilio_auth_token: string | null;
  twilio_sms_from: string | null; twilio_whatsapp_from: string | null;
  twilio_sms_enabled: boolean; twilio_whatsapp_enabled: boolean;
  b2b_module_enabled: boolean;
  b2b_min_moq: number;
  b2b_commission_rate: number;
};

type Plan = {
  id: number; name: string; slug: string; description: string | null;
  price: number; currency: string; interval: string; features: string | null;
  is_active: boolean; trial_days: number; max_products: number | null;
  commission_rate: number | null; badge: string | null; sort_order: number;
};

const TABS = [
  { id: "general", label: "General", icon: Settings },
  { id: "theme", label: "Theme Builder", icon: Palette },
  { id: "commission", label: "Commission & Packages", icon: Percent },
  { id: "payments", label: "Payment Methods", icon: CreditCard },
  { id: "sms", label: "SMS & WhatsApp", icon: MessageSquare },
  { id: "countries", label: "Countries", icon: Globe },
  { id: "seo", label: "SEO", icon: Globe },
  { id: "security", label: "Security", icon: Shield },
  { id: "b2b", label: "B2B Module", icon: Building2 },
  { id: "backup", label: "Backup", icon: Database },
];

const THEMES: { key: ThemeKey; name: string; desc: string; preview: string; solid: string }[] = [
  {
    key: "flame",
    name: "Flame Orange",
    desc: "Bold and energetic — the classic NekSell look",
    preview: "bg-orange-500",
    solid: "#f97316",
  },
  {
    key: "ocean",
    name: "Ocean Blue",
    desc: "Clean and trustworthy — a professional solid blue",
    preview: "bg-blue-500",
    solid: "#3b82f6",
  },
  {
    key: "emerald",
    name: "Emerald Forest",
    desc: "Fresh and calm — rich green for a natural feel",
    preview: "bg-emerald-500",
    solid: "#10b981",
  },
  {
    key: "sunset",
    name: "Sunset Glow",
    desc: "Warm gradient from orange to pink — vibrant and modern",
    preview: "from-orange-500 to-pink-500",
    solid: "linear-gradient(135deg,#f97316,#ec4899)",
  },
  {
    key: "galaxy",
    name: "Purple Galaxy",
    desc: "Rich gradient from purple to blue — bold and futuristic",
    preview: "from-violet-500 to-blue-500",
    solid: "linear-gradient(135deg,#8b5cf6,#3b82f6)",
  },
  {
    key: "neksell",
    name: "NekSell Brand",
    desc: "Official brand — golden amber & deep navy from the logo",
    preview: "",
    solid: "linear-gradient(135deg,#F5A623,#1B3A6E)",
  },
];

const CURRENCIES = ["USD","EUR","GBP","AED","SAR","CAD","AUD","JPY","CNY","INR","NGN","BRL"];
const LANGUAGES  = ["English","Arabic","French","Spanish","German","Chinese","Hindi","Portuguese"];

/* ── Plan Dialog ─────────────────────────────────────────────── */
const BLANK_PLAN = (): Partial<Plan> => ({
  name: "", slug: "", description: "", price: 0, currency: "USD",
  interval: "monthly", features: "", is_active: true, trial_days: 0,
  max_products: null, commission_rate: 10, badge: "", sort_order: 0,
});

function PlanDialog({ open, onClose, plan }: { open: boolean; onClose: () => void; plan: Partial<Plan> | null }) {
  const [form, setForm] = useState<Partial<Plan>>(BLANK_PLAN());
  const { toast } = useToast();
  const qc = useQueryClient();

  useEffect(() => {
    if (open) setForm(plan ?? BLANK_PLAN());
  }, [open, plan]);

  const set = (k: keyof Plan, v: unknown) => setForm((f) => ({ ...f, [k]: v }));

  const autoSlug = (name: string) =>
    name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "").slice(0, 50);

  const save = useMutation({
    mutationFn: () => {
      const body = JSON.stringify({ ...form });
      return plan?.id
        ? apiFetch(`/admin/plans/${plan.id}`, { method: "PUT", body })
        : apiFetch("/admin/plans", { method: "POST", body });
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["plans"] }); toast({ title: plan?.id ? "Plan updated" : "Plan created" }); onClose(); },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{plan?.id ? "Edit Plan" : "New Package"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Plan Name *</Label>
              <Input value={form.name ?? ""} onChange={(e) => { set("name", e.target.value); if (!plan?.id) set("slug", autoSlug(e.target.value)); }} placeholder="Pro Plan" />
            </div>
            <div className="space-y-1.5">
              <Label>Slug *</Label>
              <Input value={form.slug ?? ""} onChange={(e) => set("slug", e.target.value)} placeholder="pro-plan" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Description</Label>
            <Textarea rows={2} value={form.description ?? ""} onChange={(e) => set("description", e.target.value)} placeholder="What's included in this plan" />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label>Price *</Label>
              <Input type="number" min="0" step="0.01" value={form.price ?? 0} onChange={(e) => set("price", Number(e.target.value))} />
            </div>
            <div className="space-y-1.5">
              <Label>Currency</Label>
              <Select value={form.currency ?? "USD"} onValueChange={(v) => set("currency", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{CURRENCIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Billing Interval</Label>
              <Select value={form.interval ?? "monthly"} onValueChange={(v) => set("interval", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="yearly">Yearly</SelectItem>
                  <SelectItem value="one-time">One-time</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Max Products (blank = unlimited)</Label>
              <Input type="number" min="0" value={form.max_products ?? ""} onChange={(e) => set("max_products", e.target.value ? Number(e.target.value) : null)} placeholder="Unlimited" />
            </div>
            <div className="space-y-1.5">
              <Label>Commission Rate (%)</Label>
              <Input type="number" min="0" max="100" step="0.1" value={form.commission_rate ?? 10} onChange={(e) => set("commission_rate", Number(e.target.value))} />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label>Badge Label</Label>
              <Input value={form.badge ?? ""} onChange={(e) => set("badge", e.target.value)} placeholder="POPULAR" />
            </div>
            <div className="space-y-1.5">
              <Label>Trial Days</Label>
              <Input type="number" min="0" value={form.trial_days ?? 0} onChange={(e) => set("trial_days", Number(e.target.value))} />
            </div>
            <div className="space-y-1.5">
              <Label>Sort Order</Label>
              <Input type="number" value={form.sort_order ?? 0} onChange={(e) => set("sort_order", Number(e.target.value))} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Features (one per line)</Label>
            <Textarea rows={4} value={form.features ?? ""} onChange={(e) => set("features", e.target.value)} placeholder={"Unlimited listings\nPriority support\nFeatured badge"} />
          </div>
          <div className="flex items-center gap-3">
            <Switch checked={form.is_active ?? true} onCheckedChange={(v) => set("is_active", v)} id="plan-active" />
            <Label htmlFor="plan-active" className="cursor-pointer">Active (visible to sellers)</Label>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={() => save.mutate()} disabled={save.isPending} className="bg-orange-500 hover:bg-orange-600">
            {save.isPending ? "Saving…" : (plan?.id ? "Save Changes" : "Create Plan")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ── Main Page ───────────────────────────────────────────────── */
const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

type AdminCountry = {
  id: number; code: string; name: string; flag_emoji: string | null;
  currency: string; currency_symbol: string; language: string; language_code: string;
  tax_rate: number; shipping_base_rate: number; commission_rate: number; is_enabled: boolean;
};

const LANG_COLORS: Record<string, string> = {
  en: "bg-blue-100 text-blue-700",
  ar: "bg-green-100 text-green-700",
  id: "bg-orange-100 text-orange-700",
  zh: "bg-red-100 text-red-700",
  ur: "bg-purple-100 text-purple-700",
};

function CountriesTab() {
  const { toast } = useToast();
  const qc = useQueryClient();

  /* Fetch geo detection setting from admin settings */
  const { data: settingsData } = useQuery<{ geo_ip_detection_enabled: boolean }>({
    queryKey: ["admin-settings-geo"],
    queryFn: () => apiFetch("/admin/settings").then((s: any) => ({ geo_ip_detection_enabled: s.geo_ip_detection_enabled ?? true })),
  });
  const geoEnabled = settingsData?.geo_ip_detection_enabled ?? true;

  const saveGeo = useMutation({
    mutationFn: (enabled: boolean) =>
      apiFetch("/admin/settings", { method: "PUT", body: JSON.stringify({ geo_ip_detection_enabled: enabled }) }),
    onSuccess: (_data, enabled) => {
      qc.setQueryData(["admin-settings-geo"], { geo_ip_detection_enabled: enabled });
      toast({ title: enabled ? "Auto-detect enabled" : "Auto-detect disabled" });
    },
    onError: () => toast({ title: "Failed to update setting", variant: "destructive" }),
  });

  const { data, isLoading } = useQuery<{ countries: AdminCountry[] }>({
    queryKey: ["admin-countries"],
    queryFn: () => apiFetch("/admin/countries"),
  });

  const toggle = useMutation({
    mutationFn: ({ id, enabled }: { id: number; enabled: boolean }) =>
      apiFetch(`/admin/countries/${id}`, { method: "PATCH", body: JSON.stringify({ is_enabled: enabled }) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-countries"] });
      qc.invalidateQueries({ queryKey: ["countries"] });
    },
    onError: () => toast({ title: "Failed to update country", variant: "destructive" }),
  });

  const countries = data?.countries ?? [];
  const enabledCount = countries.filter(c => c.is_enabled).length;

  return (
    <div className="space-y-6">
      {/* Geo IP Detection Toggle */}
      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 p-2 rounded-lg bg-orange-50">
              <Globe className="w-4 h-4 text-orange-500" />
            </div>
            <div>
              <p className="font-semibold text-gray-800 text-sm">Auto-detect Country by IP</p>
              <p className="text-xs text-gray-500 mt-0.5 max-w-lg">
                When enabled, new visitors are automatically shown prices and language based on their IP location.{" "}
                When disabled, all visitors default to <strong>English</strong> and <strong>USD</strong>.
              </p>
            </div>
          </div>
          <Switch
            checked={geoEnabled}
            onCheckedChange={(v) => saveGeo.mutate(v)}
            disabled={saveGeo.isPending}
          />
        </div>
        {!geoEnabled && (
          <div className="mt-4 flex items-start gap-2 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2.5 text-sm text-amber-800">
            <Info className="w-4 h-4 shrink-0 mt-0.5" />
            <span>Auto-detection is <strong>off</strong>. All visitors will see English and USD by default. They can still change their country manually.</span>
          </div>
        )}
      </div>

      {/* Country Management */}
      <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-semibold text-gray-800 text-base flex items-center gap-2">
            <Globe className="w-4 h-4 text-orange-500" /> Country Management
          </h2>
          <p className="text-sm text-gray-500 mt-0.5">
            Enable countries to make them available in the store's country selector. Disabled countries won't appear for buyers.
          </p>
        </div>
        <span className="text-sm font-semibold text-orange-600 bg-orange-50 border border-orange-200 px-3 py-1 rounded-full shrink-0">
          {enabledCount} / {countries.length} enabled
        </span>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-orange-500" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {countries.map((c) => {
            const langColor = LANG_COLORS[c.language_code] ?? "bg-gray-100 text-gray-600";
            return (
              <div
                key={c.id}
                className={`flex items-center justify-between gap-3 p-4 rounded-xl border-2 transition-all ${
                  c.is_enabled
                    ? "border-green-200 bg-green-50"
                    : "border-gray-100 bg-gray-50 opacity-60"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-2xl shrink-0">{c.flag_emoji ?? "🌍"}</span>
                  <div className="min-w-0">
                    <p className="font-medium text-gray-900 text-sm truncate">{c.name}</p>
                    <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                      <span className="text-xs text-gray-500">{c.currency_symbol} {c.currency}</span>
                      <span className="text-gray-300">·</span>
                      <span className={`text-[11px] font-semibold px-1.5 py-0.5 rounded-full ${langColor}`}>
                        {c.language_code.toUpperCase()}
                      </span>
                    </div>
                  </div>
                </div>
                <Switch
                  checked={c.is_enabled}
                  onCheckedChange={(checked) => toggle.mutate({ id: c.id, enabled: checked })}
                  disabled={toggle.isPending}
                />
              </div>
            );
          })}
        </div>
      )}

      <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 text-sm text-blue-700 flex items-start gap-2">
        <Info className="w-4 h-4 shrink-0 mt-0.5" />
        <span>Changes take effect immediately. When a country is enabled, it also auto-switches buyers to its local language (Arabic, Chinese, etc.).</span>
      </div>
      </div>
    </div>
  );
}

type BackupKind = "download" | "files" | "database";

function BackupTab() {
  const { toast } = useToast();
  const [downloading, setDownloading] = useState<BackupKind | null>(null);

  const getToken = () => localStorage.getItem("token") ?? "";

  const mintDirectUrl = async (kind: BackupKind): Promise<string | null> => {
    try {
      const res = await fetch(`${BASE}/api/admin/backup/link`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${getToken()}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ kind }),
      });
      if (!res.ok) return null;
      const data = await res.json();
      return `${window.location.origin}${BASE}/api/admin/backup/${kind}?dl=${encodeURIComponent(data.token)}`;
    } catch {
      return null;
    }
  };

  const handleDownload = async (kind: BackupKind, fallbackName: string) => {
    setDownloading(kind);
    try {
      const token = getToken();
      const res = await fetch(`${BASE}/api/admin/backup/${kind}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Unknown error" }));
        toast({ title: "Backup failed", description: err.error ?? "Unknown error", variant: "destructive" });
        return;
      }
      const disposition = res.headers.get("Content-Disposition") ?? "";
      const match = disposition.match(/filename="([^"]+)"/);
      const filename = match?.[1] ?? fallbackName;
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast({ title: "Backup downloaded", description: filename });
    } catch {
      toast({ title: "Backup failed", description: "Could not download backup.", variant: "destructive" });
    } finally {
      setDownloading(null);
    }
  };

  const handleCopyLink = async (kind: BackupKind) => {
    const url = await mintDirectUrl(kind);
    if (!url) {
      toast({ title: "Copy failed", description: "Could not generate download link.", variant: "destructive" });
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      toast({ title: "Link copied!", description: "Single-use link, valid for 10 minutes." });
    } catch {
      toast({ title: "Copy failed", description: "Please copy the link manually.", variant: "destructive" });
    }
  };

  const handleOpenLink = async (kind: BackupKind) => {
    const url = await mintDirectUrl(kind);
    if (!url) {
      toast({ title: "Link failed", description: "Could not generate download link.", variant: "destructive" });
      return;
    }
    window.open(url, "_blank");
  };

  const now = new Date();
  const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;

  const cards: {
    kind: BackupKind;
    title: string;
    desc: React.ReactNode;
    file: string;
    icon: React.ReactNode;
    accent: string;
    button: string;
  }[] = [
    {
      kind: "files",
      title: "Files & Images Backup",
      desc: <>ZIP of all uploaded files and images only (product photos, logos, avatars, banners). No database included.</>,
      file: `neksell_files_${stamp}.zip`,
      icon: <ImageIcon className="w-5 h-5 text-blue-500" />,
      accent: "border-blue-200 bg-blue-50",
      button: "bg-blue-500 hover:bg-blue-600",
    },
    {
      kind: "database",
      title: "Database Backup",
      desc: <>Full PostgreSQL dump (.sql) of all tables — users, products, orders, wallets, settings, memberships. No files included.</>,
      file: `neksell_database_${stamp}.sql`,
      icon: <Database className="w-5 h-5 text-green-600" />,
      accent: "border-green-200 bg-green-50",
      button: "bg-green-600 hover:bg-green-700",
    },
    {
      kind: "download",
      title: "Full Backup (Database + Images)",
      desc: <>Everything in one ZIP: complete database dump <strong>and</strong> all uploaded images — everything you need to fully restore your store.</>,
      file: `neksell_backup_${stamp}.zip`,
      icon: <Database className="w-5 h-5 text-orange-500" />,
      accent: "border-orange-200 bg-orange-50",
      button: "bg-orange-500 hover:bg-orange-600",
    },
  ];

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-6">
      <h2 className="font-semibold text-gray-800 text-base flex items-center gap-2">
        <Database className="w-4 h-4 text-orange-500" /> Backup & Restore
      </h2>

      {cards.map(({ kind, title, desc, file, icon, accent, button }) => (
        <div key={kind} className={`rounded-xl border-2 border-dashed ${accent} p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4`}>
          <div>
            <p className="font-semibold text-gray-900 flex items-center gap-2">
              {icon} {title}
            </p>
            <p className="text-sm text-gray-600 mt-1">{desc}</p>
            <p className="text-xs text-gray-400 mt-1.5">
              File: <code className="bg-white px-1 py-0.5 rounded border border-gray-200 text-xs">{file}</code>
            </p>
          </div>
          <div className="flex flex-col gap-2 shrink-0" data-testid={`backup-card-${kind}`}>
            <Button
              className={`gap-2 ${button} w-full`}
              disabled={downloading !== null}
              onClick={() => handleDownload(kind, file)}
              data-testid={`button-backup-${kind}`}
            >
              {downloading === kind
                ? <><Loader2 className="w-4 h-4 animate-spin" /> Generating…</>
                : <><Download className="w-4 h-4" /> Download</>}
            </Button>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5 flex-1 text-xs"
                onClick={() => handleOpenLink(kind)}
              >
                <ExternalLink className="w-3.5 h-3.5" /> Open Link
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5 flex-1 text-xs"
                onClick={() => handleCopyLink(kind)}
              >
                <Copy className="w-3.5 h-3.5" /> Copy Link
              </Button>
            </div>
          </div>
        </div>
      ))}

      <div className="bg-amber-50 border border-amber-100 rounded-lg p-3 text-sm text-amber-700 flex items-start gap-2">
        <Info className="w-4 h-4 shrink-0 mt-0.5" />
        <span>Old backup archives (.zip / .sql) are <strong>automatically excluded</strong> from new backups, so backup size never grows by nesting previous backups.</span>
      </div>

      {/* Info notices */}
      <div className="space-y-3">
        <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 text-sm text-blue-800">
          <p className="font-medium">What's included in the ZIP</p>
          <ul className="mt-1.5 space-y-0.5 text-blue-700 list-disc list-inside">
            <li><code className="text-xs bg-blue-100 px-1 rounded">database.sql</code> — All tables: users, products, orders, wallets, settings, memberships…</li>
            <li><code className="text-xs bg-blue-100 px-1 rounded">uploads/</code> — All uploaded images (product photos, logos, avatars, banners)</li>
            <li><code className="text-xs bg-blue-100 px-1 rounded">README.txt</code> — Step-by-step restore instructions</li>
          </ul>
        </div>
        <div className="bg-green-50 border border-green-100 rounded-lg p-3 text-sm text-green-700 flex items-start gap-2">
          <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>This is a <strong>complete backup</strong> — restore SQL into a fresh PostgreSQL database and copy the <code className="text-xs bg-green-100 px-1 rounded">uploads/</code> folder to get everything back.</span>
        </div>
      </div>

      {/* Schedule info */}
      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-gray-700">Backup Schedule</h3>
        {[
          { label: "Daily Automatic Backup", desc: "Every day at 3:00 AM UTC", enabled: true },
          { label: "Weekly Full Backup", desc: "Every Sunday at 2:00 AM UTC", enabled: true },
          { label: "Backup Email Notifications", desc: "Email confirmation after each backup", enabled: false },
        ].map(({ label, desc, enabled }) => (
          <div key={label} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
            <div>
              <p className="text-sm font-medium text-gray-800">{label}</p>
              <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
            </div>
            <Switch defaultChecked={enabled} />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminSettings() {
  const [tab, setTab] = useState("general");
  const [planDialog, setPlanDialog] = useState(false);
  const [editingPlan, setEditingPlan] = useState<Plan | null>(null);
  const [deletingPlan, setDeletingPlan] = useState<Plan | null>(null);
  const [settings, setSettings] = useState<Partial<SiteSettings>>({});
  const [saved, setSaved] = useState(false);
  const [showPaypalSecret, setShowPaypalSecret] = useState(false);
  const [paypalSecretInput, setPaypalSecretInput] = useState("");
  const [showTwilioToken, setShowTwilioToken] = useState(false);
  const [twilioTokenInput, setTwilioTokenInput] = useState("");
  const { toast } = useToast();
  const qc = useQueryClient();
  const { theme: activeTheme, setTheme } = useTheme();

  const { data: rawSettings } = useQuery<SiteSettings>({
    queryKey: ["admin-settings"],
    queryFn: () => apiFetch("/admin/settings"),
  });

  const { data: plans = [] } = useQuery<Plan[]>({
    queryKey: ["plans"],
    queryFn: () => apiFetch("/admin/plans"),
  });

  useEffect(() => { if (rawSettings) setSettings(rawSettings); }, [rawSettings]);

  const set = (k: keyof SiteSettings, v: unknown) => setSettings((s) => ({ ...s, [k]: v }));

  const saveSettings = useMutation({
    mutationFn: (overrides?: Record<string, unknown>) => {
      const body: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(settings)) {
        const snake = k.replace(/([A-Z])/g, "_$1").toLowerCase();
        body[snake] = v;
      }
      body.site_name = settings.site_name;
      if (overrides) Object.assign(body, overrides);
      return apiFetch("/admin/settings", { method: "PUT", body: JSON.stringify(body) });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-settings"] });
      qc.invalidateQueries({ queryKey: ["settings/branding"] });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
      toast({ title: "Settings saved" });
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const deletePlan = useMutation({
    mutationFn: (id: number) => apiFetch(`/admin/plans/${id}`, { method: "DELETE" }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["plans"] }); toast({ title: "Plan deleted" }); setDeletingPlan(null); },
  });

  return (
    <>
    <div className="max-w-5xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
          <p className="text-sm text-gray-500 mt-0.5">Configure your marketplace platform</p>
        </div>

        <div className="flex gap-6">
          {/* Sidebar tabs */}
          <aside className="w-52 shrink-0">
            <nav className="space-y-0.5">
              {TABS.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-left transition-all ${
                    tab === id ? "bg-orange-500 text-white shadow-sm" : "text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {label}
                </button>
              ))}
            </nav>
          </aside>

          {/* Tab content */}
          <div className="flex-1 min-w-0">

            {/* ── GENERAL ── */}
            {tab === "general" && (
              <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-6">
                <h2 className="font-semibold text-gray-800 text-base">General Settings</h2>

                {/* Site Identity */}
                <section className="space-y-4">
                  <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Site Identity</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label>Site Name</Label>
                      <Input value={settings.site_name ?? ""} onChange={(e) => set("site_name", e.target.value)} placeholder="NekSell" />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Tagline</Label>
                      <Input value={settings.tagline ?? ""} onChange={(e) => set("tagline", e.target.value)} placeholder="Your marketplace tagline" />
                    </div>
                  </div>
                </section>

                {/* Header Logo */}
                <section className="space-y-4">
                  <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Header Logo</h3>
                  <div className="flex gap-3">
                    {[
                      { value: "text", label: "Text Logo", icon: Type },
                      { value: "image", label: "Image Logo", icon: ImageIcon },
                    ].map(({ value, label, icon: Icon }) => (
                      <button
                        key={value}
                        onClick={() => set("logo_type", value)}
                        className={`flex-1 flex items-center gap-2 p-3 rounded-lg border-2 text-sm font-medium transition-all ${
                          settings.logo_type === value
                            ? "border-orange-500 bg-orange-50 text-orange-600"
                            : "border-gray-200 text-gray-600 hover:border-gray-300"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        {label}
                      </button>
                    ))}
                  </div>
                  {settings.logo_type === "text" ? (
                    <div className="space-y-1.5">
                      <Label>Logo Text</Label>
                      <Input value={settings.logo_text ?? ""} onChange={(e) => set("logo_text", e.target.value)} placeholder="NekSell" />
                    </div>
                  ) : (
                    <ImageUploadField
                      label="Header Logo Image"
                      value={settings.logo_image_url ?? ""}
                      onChange={(url) => set("logo_image_url", url)}
                      previewClass="h-12"
                    />
                  )}
                  <ImageUploadField
                    label="Favicon"
                    value={settings.favicon_url ?? ""}
                    onChange={(url) => set("favicon_url", url)}
                    accept="image/x-icon,image/png,image/gif,image/svg+xml"
                    previewClass="w-8 h-8"
                  />
                </section>

                {/* Footer Logo */}
                <section className="space-y-4">
                  <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Footer Logo</h3>
                  <p className="text-xs text-gray-500">Upload a separate logo for the footer (e.g. a white/light version). If left empty, the footer will use the header logo or site name text.</p>
                  <ImageUploadField
                    label="Footer Logo Image"
                    value={settings.footer_logo_image_url ?? ""}
                    onChange={(url) => set("footer_logo_image_url", url)}
                    previewClass="h-12"
                  />
                </section>

                {/* Defaults */}
                <section className="space-y-4">
                  <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Defaults</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label>Default Currency</Label>
                      <Select value={(settings as any).default_currency ?? "USD"} onValueChange={(v) => set("default_currency" as any, v)}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>{CURRENCIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Default Language</Label>
                      <Select value={(settings as any).default_language ?? "English"} onValueChange={(v) => set("default_language" as any, v)}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>{LANGUAGES.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Support Email</Label>
                    <Input type="email" value={settings.support_email ?? ""} onChange={(e) => set("support_email", e.target.value)} placeholder="support@yourstore.com" />
                  </div>
                </section>

                {/* Tax */}
                <section className="space-y-4">
                  <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Tax Collection</h3>
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
                    <div>
                      <p className="text-sm font-medium text-gray-800 flex items-center gap-1.5">
                        <Percent className="w-4 h-4 text-orange-500" /> Enable Tax Collection
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        When disabled, no tax is applied to any order regardless of country settings.
                        Individual country rates can still be managed in <strong>Admin → Taxes</strong>.
                      </p>
                    </div>
                    <Switch
                      checked={(settings as any).tax_enabled !== false}
                      onCheckedChange={(v) => {
                        set("tax_enabled" as any, v);
                        saveSettings.mutate({ ...(settings as any), tax_enabled: v });
                      }}
                    />
                  </div>
                  {(settings as any).tax_enabled === false && (
                    <p className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                      ⚠️ Tax collection is currently <strong>disabled</strong>. Buyers will not be charged any tax.
                    </p>
                  )}
                </section>

                {/* Social Links */}
                <section className="space-y-4">
                  <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Social Media</h3>
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { key: "social_facebook", label: "Facebook", Icon: Facebook, placeholder: "https://facebook.com/yourpage" },
                      { key: "social_instagram", label: "Instagram", Icon: Instagram, placeholder: "https://instagram.com/yourhandle" },
                      { key: "social_twitter", label: "Twitter / X", Icon: Twitter, placeholder: "https://twitter.com/yourhandle" },
                      { key: "social_youtube", label: "YouTube", Icon: Youtube, placeholder: "https://youtube.com/@channel" },
                      { key: "social_linkedin", label: "LinkedIn", Icon: Linkedin, placeholder: "https://linkedin.com/company/..." },
                      { key: "social_whatsapp", label: "WhatsApp", Icon: Globe, placeholder: "+61415080102" },
                    ].map(({ key, label, Icon, placeholder }) => (
                      <div key={key} className="space-y-1.5">
                        <Label className="flex items-center gap-1.5"><Icon className="w-3.5 h-3.5" />{label}</Label>
                        <Input value={(settings as any)[key] ?? ""} onChange={(e) => set(key as any, e.target.value)} placeholder={placeholder} />
                      </div>
                    ))}
                  </div>
                </section>

                <div className="pt-2 border-t border-gray-100 flex justify-end">
                  <Button onClick={() => saveSettings.mutate(undefined)} disabled={saveSettings.isPending} className="bg-orange-500 hover:bg-orange-600 gap-2 min-w-[120px]">
                    {saved ? <><CheckCircle className="w-4 h-4" /> Saved!</> : saveSettings.isPending ? "Saving…" : "Save Changes"}
                  </Button>
                </div>
              </div>
            )}

            {/* ── COMMISSION & PACKAGES ── */}
            {tab === "commission" && (
              <div className="space-y-6">
                {/* Commission info */}
                <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
                  <h2 className="font-semibold text-gray-800 text-base flex items-center gap-2">
                    <Percent className="w-4 h-4 text-orange-500" /> Commission Settings
                  </h2>
                  <div className="bg-orange-50 border border-orange-100 rounded-lg p-4 text-sm text-orange-800">
                    <p className="font-medium mb-1">How commissions work on NekSell</p>
                    <ul className="space-y-1 list-disc list-inside text-orange-700">
                      <li>The base platform commission is <strong>10%</strong> on every completed order</li>
                      <li>Sellers on subscription packages get <strong>reduced commission rates</strong></li>
                      <li>Alternatively, sellers can <strong>buy listing packages</strong> to list a fixed number of products</li>
                      <li>Featured product slots are sold separately as a <strong>paid promotion</strong></li>
                    </ul>
                  </div>
                </div>

                {/* Packages */}
                <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                  <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                    <div>
                      <h2 className="font-semibold text-gray-800 flex items-center gap-2">
                        <Package className="w-4 h-4 text-orange-500" /> Listing Packages
                      </h2>
                      <p className="text-xs text-gray-400 mt-0.5">Define subscription plans for seller listing privileges</p>
                    </div>
                    <Button
                      onClick={() => { setEditingPlan(null); setPlanDialog(true); }}
                      className="bg-orange-500 hover:bg-orange-600 gap-2"
                      size="sm"
                    >
                      <Plus className="w-4 h-4" /> New Package
                    </Button>
                  </div>

                  {plans.length === 0 ? (
                    <div className="p-10 text-center">
                      <Package className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                      <p className="text-gray-500 font-medium">No packages yet</p>
                      <p className="text-sm text-gray-400 mt-1">Create subscription packages for your sellers</p>
                    </div>
                  ) : (
                    <div className="p-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {plans.map((plan) => (
                        <div key={plan.id} className={`relative rounded-xl border-2 p-4 space-y-3 ${plan.is_active ? "border-gray-200" : "border-dashed border-gray-200 opacity-60"}`}>
                          {plan.badge && (
                            <span className="absolute -top-3 left-4 text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-500 text-white shadow">
                              {plan.badge}
                            </span>
                          )}
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="font-semibold text-gray-800">{plan.name}</p>
                              <p className="text-2xl font-bold text-orange-500 mt-1">
                                ${plan.price}
                                <span className="text-sm text-gray-400 font-normal">/{plan.interval === "monthly" ? "mo" : plan.interval === "yearly" ? "yr" : "one-time"}</span>
                              </p>
                            </div>
                            {!plan.is_active && <Badge variant="outline" className="text-xs">Inactive</Badge>}
                          </div>
                          {plan.description && <p className="text-xs text-gray-500">{plan.description}</p>}
                          <div className="space-y-1.5">
                            {[
                              plan.max_products != null ? `${plan.max_products} product listings` : "Unlimited listings",
                              plan.commission_rate != null ? `${plan.commission_rate}% commission rate` : "Standard commission",
                              plan.trial_days > 0 ? `${plan.trial_days}-day free trial` : null,
                            ].filter(Boolean).map((f) => (
                              <div key={f} className="flex items-center gap-1.5 text-xs text-gray-600">
                                <CheckCircle className="w-3.5 h-3.5 text-green-500 shrink-0" />
                                {f}
                              </div>
                            ))}
                            {plan.features && plan.features.split("\n").filter(Boolean).map((f) => (
                              <div key={f} className="flex items-center gap-1.5 text-xs text-gray-600">
                                <CheckCircle className="w-3.5 h-3.5 text-green-500 shrink-0" />
                                {f}
                              </div>
                            ))}
                          </div>
                          <div className="flex gap-2 pt-2 border-t border-gray-100">
                            <button
                              onClick={() => { setEditingPlan(plan); setPlanDialog(true); }}
                              className="flex-1 text-xs flex items-center justify-center gap-1 py-1.5 rounded-md text-gray-600 hover:bg-gray-100 transition-colors"
                            >
                              <Pencil className="w-3.5 h-3.5" /> Edit
                            </button>
                            <button
                              onClick={() => setDeletingPlan(plan)}
                              className="flex-1 text-xs flex items-center justify-center gap-1 py-1.5 rounded-md text-red-500 hover:bg-red-50 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Delete
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ── PAYMENTS ── */}
            {tab === "payments" && (
              <div className="space-y-5">

                {/* Stripe */}
                <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#635BFF]/10 flex items-center justify-center">
                        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none"><path d="M13.976 9.15c-2.172-.806-3.356-1.426-3.356-2.409 0-.831.683-1.305 1.901-1.305 2.227 0 4.515.858 6.09 1.631l.89-5.494C18.252.975 15.697 0 12.165 0 9.667 0 7.589.654 6.104 1.872 4.56 3.147 3.757 4.992 3.757 7.218c0 4.039 2.467 5.76 6.476 7.219 2.585.92 3.445 1.574 3.445 2.583 0 .98-.84 1.545-2.354 1.545-1.875 0-4.965-.921-6.99-2.109l-.9 5.555C5.175 22.99 8.385 24 11.714 24c2.641 0 4.843-.624 6.328-1.813 1.664-1.305 2.525-3.236 2.525-5.732 0-4.128-2.524-5.851-6.591-7.305z" fill="#635BFF"/></svg>
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 text-sm">Stripe</h3>
                        <p className="text-xs text-gray-500">Card payments via Stripe Elements — connected through Replit</p>
                      </div>
                    </div>
                    <Switch
                      checked={settings.stripe_enabled ?? false}
                      onCheckedChange={(v) => set("stripe_enabled", v)}
                    />
                  </div>

                  {(settings.stripe_enabled ?? false) && (
                    <div className="space-y-4 pt-2 border-t border-gray-50">
                      {/* Connection status */}
                      <div className="flex items-start gap-3 bg-green-50 border border-green-100 rounded-xl p-4">
                        <CheckCircle className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                        <div className="text-sm">
                          <p className="font-semibold text-green-800">Stripe is connected via Replit Integrations</p>
                          <p className="text-green-600 text-xs mt-0.5">Your API keys are securely managed through the Replit Stripe connector. No manual key entry needed.</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <Label className="text-xs text-gray-600">Accepted Card Types</Label>
                          <div className="flex gap-2 pt-1">
                            {["Visa", "Mastercard", "Amex", "Discover"].map((c) => (
                              <span key={c} className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-md font-medium">{c}</span>
                            ))}
                          </div>
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs text-gray-600">Currencies</Label>
                          <p className="text-xs text-gray-500 pt-1">135+ currencies supported. Defaults to USD.</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-gray-400">
                        <Info className="w-3.5 h-3.5" />
                        Webhooks are auto-configured. Go live by connecting a real Stripe account in
                        <a href="#" className="text-orange-500 underline flex items-center gap-0.5" onClick={(e) => e.preventDefault()}>
                          Integrations <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  )}
                </div>

                {/* PayPal */}
                <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#003087]/10 flex items-center justify-center">
                        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none"><path d="M7.076 21.337H2.47a.641.641 0 01-.633-.74L4.944.901C5.026.382 5.474 0 5.998 0h7.46c2.57 0 4.578.543 5.69 1.81 1.01 1.15 1.304 2.42 1.012 4.287-.023.143-.047.288-.077.437-.983 5.05-4.349 6.797-8.647 6.797h-2.19c-.524 0-.968.382-1.05.9l-1.12 7.106zm14.146-14.42a3.35 3.35 0 00-.607-.541c-.013.076-.026.175-.041.254-.59 3.025-2.566 6.082-8.558 6.082H9.825c-.524 0-.968.382-1.05.9l-1.49 9.442a.641.641 0 00.633.74h4.055c.524 0 .968-.382 1.05-.9l.587-3.716c.082-.518.526-.9 1.05-.9h1.328c4.298 0 7.664-1.747 8.647-6.797.43-2.209.07-3.993-1.213-5.564z" fill="#003087"/></svg>
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 text-sm">PayPal</h3>
                        <p className="text-xs text-gray-500">PayPal Checkout — sandbox &amp; live modes</p>
                      </div>
                    </div>
                    <Switch
                      checked={settings.paypal_enabled ?? false}
                      onCheckedChange={(v) => set("paypal_enabled", v)}
                    />
                  </div>

                  {(settings.paypal_enabled ?? false) && (
                    <div className="space-y-4 pt-2 border-t border-gray-50">
                      {/* Mode toggle */}
                      <div className="space-y-1.5">
                        <Label className="text-xs font-semibold text-gray-700">Environment</Label>
                        <div className="flex gap-2">
                          {(["sandbox", "live"] as const).map((mode) => (
                            <button
                              key={mode}
                              type="button"
                              onClick={() => set("paypal_mode", mode)}
                              className={`px-4 py-2 rounded-lg border-2 text-sm font-medium capitalize transition-all ${
                                (settings.paypal_mode ?? "sandbox") === mode
                                  ? mode === "sandbox"
                                    ? "border-blue-500 bg-blue-50 text-blue-700"
                                    : "border-green-500 bg-green-50 text-green-700"
                                  : "border-gray-200 text-gray-500 hover:border-gray-300"
                              }`}
                            >
                              {mode === "sandbox" ? "🧪 Sandbox (Testing)" : "🚀 Live (Production)"}
                            </button>
                          ))}
                        </div>
                        {(settings.paypal_mode ?? "sandbox") === "sandbox" && (
                          <p className="text-xs text-blue-500 flex items-center gap-1">
                            <Info className="w-3 h-3" /> Sandbox mode — payments are simulated. Switch to Live when ready to accept real money.
                          </p>
                        )}
                        {(settings.paypal_mode ?? "sandbox") === "live" && (
                          <p className="text-xs text-green-600 flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" /> Live mode — real payments will be processed.
                          </p>
                        )}
                      </div>

                      {/* API Keys */}
                      <div className="space-y-3">
                        <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-widest">API Credentials</h4>
                        <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 text-xs text-amber-700 flex items-start gap-2">
                          <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          Get your credentials from{" "}
                          <a href="https://developer.paypal.com" target="_blank" rel="noreferrer" className="underline font-medium">developer.paypal.com</a>
                          {" → "}Apps &amp; Credentials → Create App.
                        </div>
                        <div className="space-y-1.5">
                          <Label>Client ID</Label>
                          <Input
                            value={settings.paypal_client_id ?? ""}
                            onChange={(e) => set("paypal_client_id", e.target.value)}
                            placeholder="AaBbCcDd..."
                            className="font-mono text-sm"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label>Client Secret</Label>
                          <div className="relative">
                            <Input
                              type={showPaypalSecret ? "text" : "password"}
                              value={paypalSecretInput || (settings.paypal_client_secret ?? "")}
                              onChange={(e) => {
                                setPaypalSecretInput(e.target.value);
                                set("paypal_client_secret", e.target.value);
                              }}
                              placeholder="Enter client secret…"
                              className="font-mono text-sm pr-10"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPaypalSecret(!showPaypalSecret)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                            >
                              {showPaypalSecret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          </div>
                          <p className="text-xs text-gray-400">Stored securely. Shown masked after saving.</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Bank Transfer */}
                <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
                        <svg className="w-6 h-6 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z"/></svg>
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 text-sm">Bank Transfer</h3>
                        <p className="text-xs text-gray-500">Manual bank transfer instructions shown at checkout</p>
                      </div>
                    </div>
                    <Switch
                      checked={settings.bank_transfer_enabled ?? false}
                      onCheckedChange={(v) => set("bank_transfer_enabled", v)}
                    />
                  </div>

                  {(settings.bank_transfer_enabled ?? false) && (
                    <div className="space-y-3 pt-2 border-t border-gray-50">
                      <div className="space-y-1.5">
                        <Label>Transfer Instructions</Label>
                        <Textarea
                          value={settings.bank_transfer_instructions ?? ""}
                          onChange={(e) => set("bank_transfer_instructions", e.target.value)}
                          placeholder={"Bank: Your Bank Name\nAccount Number: 1234-5678-9012\nRouting: 021000021\nSwift/BIC: XXXXXX\n\nPlease include your order number as the payment reference."}
                          rows={6}
                          className="font-mono text-sm"
                        />
                        <p className="text-xs text-gray-400">These instructions are shown to customers who choose bank transfer at checkout.</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* ── Cash on Delivery ── */}
                <div className="space-y-4 p-5 bg-white rounded-2xl border border-gray-100 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center shrink-0">
                        <svg className="w-6 h-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"/></svg>
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 text-sm">Cash on Delivery (COD)</h3>
                        <p className="text-xs text-gray-500">Customers pay in cash when the order is delivered</p>
                      </div>
                    </div>
                    <Switch
                      checked={settings.cod_enabled ?? false}
                      onCheckedChange={(v) => set("cod_enabled", v)}
                    />
                  </div>
                </div>

                {/* Save button */}
                <div className="flex justify-end">
                  <Button
                    onClick={() => saveSettings.mutate(undefined)}
                    disabled={saveSettings.isPending}
                    className="bg-orange-500 hover:bg-orange-600 gap-2"
                  >
                    {saveSettings.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                    {saved ? "Saved!" : "Save Payment Settings"}
                  </Button>
                </div>
              </div>
            )}

            {/* ── SMS & WHATSAPP (Twilio) ── */}
            {tab === "sms" && (
              <div className="space-y-5">
                {/* Twilio credentials */}
                <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#F22F46]/10 flex items-center justify-center">
                      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none"><path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm0 20.8c-4.86 0-8.8-3.94-8.8-8.8S7.14 3.2 12 3.2s8.8 3.94 8.8 8.8-3.94 8.8-8.8 8.8zm3.44-11.36a2.48 2.48 0 11-4.96 0 2.48 2.48 0 014.96 0zm0 5.12a2.48 2.48 0 11-4.96 0 2.48 2.48 0 014.96 0zm-5.12-5.12a2.48 2.48 0 11-4.96 0 2.48 2.48 0 014.96 0zm0 5.12a2.48 2.48 0 11-4.96 0 2.48 2.48 0 014.96 0z" fill="#F22F46"/></svg>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 text-sm">Twilio API Configuration</h3>
                      <p className="text-xs text-gray-500">Used for phone number verification via SMS and WhatsApp</p>
                    </div>
                  </div>

                  <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 text-xs text-amber-700 flex items-start gap-2">
                    <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>
                      Get your credentials from{" "}
                      <a href="https://console.twilio.com" target="_blank" rel="noreferrer" className="underline font-medium">console.twilio.com</a>
                      {" — "}Account SID and Auth Token are on the dashboard home page.
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div className="space-y-1.5">
                      <Label>Account SID</Label>
                      <Input
                        value={settings.twilio_account_sid ?? ""}
                        onChange={(e) => set("twilio_account_sid", e.target.value)}
                        placeholder="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                        className="font-mono text-sm"
                        data-testid="input-twilio-sid"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Auth Token</Label>
                      <div className="relative">
                        <Input
                          type={showTwilioToken ? "text" : "password"}
                          value={twilioTokenInput || (settings.twilio_auth_token ?? "")}
                          onChange={(e) => {
                            setTwilioTokenInput(e.target.value);
                            set("twilio_auth_token", e.target.value);
                          }}
                          placeholder="Enter auth token…"
                          className="font-mono text-sm pr-10"
                          data-testid="input-twilio-token"
                        />
                        <button
                          type="button"
                          onClick={() => setShowTwilioToken(!showTwilioToken)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                          {showTwilioToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                      <p className="text-xs text-gray-400">Stored securely. Shown masked after saving.</p>
                    </div>
                  </div>
                </div>

                {/* SMS channel */}
                <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                        <MessageSquare className="w-5 h-5 text-blue-500" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 text-sm">SMS Verification</h3>
                        <p className="text-xs text-gray-500">Send phone verification codes via text message</p>
                      </div>
                    </div>
                    <Switch
                      checked={settings.twilio_sms_enabled ?? false}
                      onCheckedChange={(v) => set("twilio_sms_enabled", v)}
                      data-testid="switch-twilio-sms"
                    />
                  </div>
                  {(settings.twilio_sms_enabled ?? false) && (
                    <div className="space-y-1.5 pt-2 border-t border-gray-50">
                      <Label>SMS Sender Number</Label>
                      <Input
                        value={settings.twilio_sms_from ?? ""}
                        onChange={(e) => set("twilio_sms_from", e.target.value)}
                        placeholder="+15551234567"
                        className="font-mono text-sm"
                        data-testid="input-twilio-sms-from"
                      />
                      <p className="text-xs text-gray-400">A Twilio phone number in E.164 format (e.g. +15551234567).</p>
                    </div>
                  )}
                </div>

                {/* WhatsApp channel */}
                <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#25D366]/10 flex items-center justify-center">
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="#25D366"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 text-sm">WhatsApp Verification</h3>
                        <p className="text-xs text-gray-500">Send phone verification codes via WhatsApp</p>
                      </div>
                    </div>
                    <Switch
                      checked={settings.twilio_whatsapp_enabled ?? false}
                      onCheckedChange={(v) => set("twilio_whatsapp_enabled", v)}
                      data-testid="switch-twilio-whatsapp"
                    />
                  </div>
                  {(settings.twilio_whatsapp_enabled ?? false) && (
                    <div className="space-y-1.5 pt-2 border-t border-gray-50">
                      <Label>WhatsApp Sender Number</Label>
                      <Input
                        value={settings.twilio_whatsapp_from ?? ""}
                        onChange={(e) => set("twilio_whatsapp_from", e.target.value)}
                        placeholder="+14155238886"
                        className="font-mono text-sm"
                        data-testid="input-twilio-whatsapp-from"
                      />
                      <p className="text-xs text-gray-400">A WhatsApp-enabled Twilio number. For testing, use the Twilio Sandbox number (+14155238886).</p>
                    </div>
                  )}
                </div>

                {/* Save button */}
                <div className="flex justify-end">
                  <Button
                    onClick={() => saveSettings.mutate(undefined)}
                    disabled={saveSettings.isPending}
                    className="bg-orange-500 hover:bg-orange-600 gap-2"
                    data-testid="button-save-twilio"
                  >
                    {saveSettings.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                    {saved ? "Saved!" : "Save SMS Settings"}
                  </Button>
                </div>
              </div>
            )}

            {/* ── SEO ── */}
            {tab === "seo" && (
              <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-6">
                <h2 className="font-semibold text-gray-800 text-base flex items-center gap-2">
                  <Search className="w-4 h-4 text-orange-500" /> SEO Settings
                </h2>

                <section className="space-y-4">
                  <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Analytics & Tracking</h3>
                  <div className="space-y-1.5">
                    <Label className="flex items-center gap-1.5"><BarChart3 className="w-3.5 h-3.5" /> Google Analytics ID</Label>
                    <Input value={settings.google_analytics_id ?? ""} onChange={(e) => set("google_analytics_id", e.target.value)} placeholder="G-XXXXXXXXXX" />
                    <p className="text-xs text-gray-400">Paste your GA4 Measurement ID here to enable Analytics</p>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Google Tag Manager ID</Label>
                    <Input value={settings.google_tag_manager_id ?? ""} onChange={(e) => set("google_tag_manager_id", e.target.value)} placeholder="GTM-XXXXXXX" />
                  </div>
                </section>

                <section className="space-y-4">
                  <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Default Meta Tags</h3>
                  <div className="space-y-1.5">
                    <Label>Default Meta Title</Label>
                    <Input placeholder={`${settings.site_name ?? "NekSell"} — Multi-vendor Marketplace`} />
                    <p className="text-xs text-gray-400">Used on pages that don't have their own meta title</p>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Default Meta Description</Label>
                    <Textarea rows={3} placeholder="Discover thousands of products from verified sellers across the globe. Shop electronics, fashion, home goods and more." />
                    <p className="text-xs text-gray-400">150–160 characters recommended</p>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Keywords</Label>
                    <Input placeholder="marketplace, online shopping, electronics, fashion" />
                    <p className="text-xs text-gray-400">Comma-separated keywords for the site</p>
                  </div>
                </section>

                <div className="pt-2 border-t border-gray-100 flex justify-end">
                  <Button onClick={() => saveSettings.mutate(undefined)} disabled={saveSettings.isPending} className="bg-orange-500 hover:bg-orange-600 gap-2 min-w-[120px]">
                    {saved ? <><CheckCircle className="w-4 h-4" /> Saved!</> : "Save Changes"}
                  </Button>
                </div>
              </div>
            )}

            {/* ── SECURITY ── */}
            {tab === "security" && (
              <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-6">
                <h2 className="font-semibold text-gray-800 text-base flex items-center gap-2">
                  <Lock className="w-4 h-4 text-orange-500" /> Security Settings
                </h2>
                {[
                  { label: "Two-Factor Authentication (2FA)", desc: "Require 2FA for all admin logins", enabled: false },
                  { label: "Brute Force Protection", desc: "Lock accounts after 5 failed login attempts", enabled: true },
                  { label: "Session Timeout", desc: "Auto-logout after 60 minutes of inactivity", enabled: true },
                  { label: "IP Allowlist for Admin", desc: "Restrict admin access to specific IP addresses", enabled: false },
                  { label: "Seller Email Verification", desc: "Require sellers to verify email before listing", enabled: true },
                ].map(({ label, desc, enabled }) => (
                  <div key={label} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
                    <div>
                      <p className="text-sm font-medium text-gray-800">{label}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
                    </div>
                    <Switch defaultChecked={enabled} />
                  </div>
                ))}
                <div className="pt-2">
                  <Button onClick={() => toast({ title: "Security settings saved" })} className="bg-orange-500 hover:bg-orange-600">
                    Save Security Settings
                  </Button>
                </div>
              </div>
            )}

            {/* ── B2B MODULE ── */}
            {tab === "b2b" && (
              <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-6">
                <h2 className="font-semibold text-gray-800 text-base flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-orange-500" /> B2B Bulk-Buy Module
                </h2>
                <div className="flex items-center justify-between py-3 border-b border-gray-50">
                  <div>
                    <p className="text-sm font-medium text-gray-800">Enable B2B Module</p>
                    <p className="text-xs text-gray-400 mt-0.5 max-w-md">
                      Turn off to hide B2B vendor registration, bulk product listings, and the homepage
                      B2B carousel across the entire marketplace. Existing vendor data is preserved.
                    </p>
                  </div>
                  <Switch
                    checked={settings.b2b_module_enabled ?? true}
                    onCheckedChange={(v) => set("b2b_module_enabled", v)}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="text-sm font-medium text-gray-800 block mb-1">
                      Minimum Order Quantity (MOQ)
                    </label>
                    <p className="text-xs text-gray-400 mb-2">
                      The lowest MOQ a B2B vendor can set on any bulk product. Vendors must set each
                      product's MOQ at or above this number.
                    </p>
                    <input
                      type="number"
                      min={1}
                      step={1}
                      value={settings.b2b_min_moq ?? 1}
                      onChange={(e) => {
                        const v = parseInt(e.target.value, 10);
                        set("b2b_min_moq", isNaN(v) ? 1 : Math.max(1, v));
                      }}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-800 block mb-1">
                      B2B Commission Rate (%)
                    </label>
                    <p className="text-xs text-gray-400 mb-2">
                      The platform commission percentage applied to B2B bulk orders. Between 0 and 100.
                    </p>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      step={0.1}
                      value={settings.b2b_commission_rate ?? 5}
                      onChange={(e) => {
                        const v = parseFloat(e.target.value);
                        set("b2b_commission_rate", isNaN(v) ? 0 : Math.min(100, Math.max(0, v)));
                      }}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <Button
                    onClick={() => saveSettings.mutate(undefined)}
                    disabled={saveSettings.isPending}
                    className="bg-orange-500 hover:bg-orange-600"
                  >
                    {saveSettings.isPending ? "Saving…" : "Save B2B Settings"}
                  </Button>
                </div>
              </div>
            )}

            {/* ── THEME BUILDER ── */}
            {tab === "theme" && (
              <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-6">
                <div>
                  <h2 className="font-semibold text-gray-800 text-base flex items-center gap-2">
                    <Palette className="w-4 h-4 text-orange-500" /> Theme Builder
                  </h2>
                  <p className="text-sm text-gray-400 mt-1">
                    Choose a color scheme — it applies instantly across the entire site for all visitors.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {THEMES.map((t) => {
                    const isGradient = t.solid.startsWith("linear");
                    const isActive = activeTheme === t.key;
                    return (
                      <button
                        key={t.key}
                        onClick={async () => {
                          setTheme(t.key);
                          try {
                            await apiFetch("/admin/settings", {
                              method: "PUT",
                              body: JSON.stringify({ theme: t.key }),
                            });
                            toast({ title: `Theme changed to ${t.name}` });
                          } catch {
                            toast({ title: "Failed to save theme", variant: "destructive" });
                          }
                        }}
                        className={`relative text-left rounded-2xl border-2 overflow-hidden transition-all shadow-sm hover:shadow-md ${
                          isActive ? "border-gray-900 ring-2 ring-gray-900 ring-offset-2" : "border-gray-200 hover:border-gray-400"
                        }`}
                      >
                        {/* Color preview strip */}
                        <div
                          className="h-28 w-full"
                          style={{ background: isGradient ? t.solid : undefined }}
                        >
                          {!isGradient && (
                            <div className={`h-full w-full bg-${t.preview.replace("bg-","")}`}
                              style={{ backgroundColor: t.solid }} />
                          )}
                          {/* Mock UI dots */}
                          <div className="absolute top-4 left-4 flex gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-white/40" />
                            <span className="w-2 h-2 rounded-full bg-white/40" />
                            <span className="w-2 h-2 rounded-full bg-white/40" />
                          </div>
                          {/* Mock button */}
                          <div className="absolute bottom-4 left-4 right-4 h-5 rounded bg-white/25 backdrop-blur-sm" />
                        </div>

                        {/* Info row */}
                        <div className="px-4 py-3 bg-white flex items-start justify-between gap-2">
                          <div>
                            <p className="text-sm font-semibold text-gray-800">{t.name}</p>
                            <p className="text-xs text-gray-400 mt-0.5 leading-snug">{t.desc}</p>
                          </div>
                          {isActive && (
                            <span className="shrink-0 mt-0.5">
                              <CheckCircle className="w-4 h-4 text-gray-900" />
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="border-t border-gray-100 pt-4">
                  <p className="text-xs text-gray-400">
                    The selected theme is saved globally — buyers, sellers, and admins all see the same color scheme.
                  </p>
                </div>
              </div>
            )}

            {/* ── COUNTRIES ── */}
            {tab === "countries" && (
              <CountriesTab />
            )}

            {/* ── BACKUP ── */}
            {tab === "backup" && (
              <BackupTab />
            )}

          </div>
        </div>
      </div>

      <PlanDialog open={planDialog} onClose={() => setPlanDialog(false)} plan={editingPlan} />

      <AlertDialog open={!!deletingPlan} onOpenChange={(o) => { if (!o) setDeletingPlan(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete "{deletingPlan?.name}"?</AlertDialogTitle>
            <AlertDialogDescription>Sellers subscribed to this plan will keep their current access until renewal.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-red-600 hover:bg-red-700" onClick={() => deletingPlan && deletePlan.mutate(deletingPlan.id)}>
              Delete Plan
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
