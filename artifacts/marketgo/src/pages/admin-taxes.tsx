import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2, Globe, CheckCircle, XCircle } from "lucide-react";
import { WORLD_COUNTRIES, getCountry } from "@/lib/countries";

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

type TaxRate = {
  id: number;
  name: string;
  rate: number;
  region?: string;
  is_active: boolean;
  applies_to_shipping: boolean;
  created_at: string;
};

const emptyForm = { name: "", rate: 8.5, region: "US", is_active: true, applies_to_shipping: false };

/* Countries already configured */
function usedCodes(rates: TaxRate[], excludeId?: number) {
  return new Set(rates.filter((r) => r.id !== excludeId && r.region).map((r) => r.region!));
}

export default function AdminTaxes() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [dialog, setDialog] = useState<{ open: boolean; rate?: TaxRate }>({ open: false });
  const [toDelete, setToDelete] = useState<TaxRate | null>(null);
  const [form, setForm] = useState(emptyForm);

  const { data, isLoading } = useQuery({ queryKey: ["admin/tax-rates"], queryFn: () => apiFetch("/admin/tax-rates") });
  const rates: TaxRate[] = (data?.tax_rates ?? []).sort((a: TaxRate, b: TaxRate) => {
    if (a.is_active !== b.is_active) return a.is_active ? -1 : 1;
    return (getCountry(a.region ?? "")?.name ?? a.region ?? "").localeCompare(
      getCountry(b.region ?? "")?.name ?? b.region ?? ""
    );
  });

  const save = useMutation({
    mutationFn: (body: object) =>
      dialog.rate
        ? apiFetch(`/admin/tax-rates/${dialog.rate.id}`, { method: "PATCH", body: JSON.stringify(body) })
        : apiFetch("/admin/tax-rates", { method: "POST", body: JSON.stringify(body) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin/tax-rates"] });
      setDialog({ open: false });
      toast({ title: dialog.rate ? "Tax rate updated" : "Country added" });
    },
    onError: (e) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const toggleActive = useMutation({
    mutationFn: ({ id, is_active }: { id: number; is_active: boolean }) =>
      apiFetch(`/admin/tax-rates/${id}`, { method: "PATCH", body: JSON.stringify({ is_active }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin/tax-rates"] }),
    onError: (e) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const remove = useMutation({
    mutationFn: (id: number) => apiFetch(`/admin/tax-rates/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin/tax-rates"] });
      setToDelete(null);
      toast({ title: "Country removed" });
    },
    onError: (e) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const openCreate = () => {
    setForm(emptyForm);
    setDialog({ open: true });
  };

  const openEdit = (r: TaxRate) => {
    setForm({ name: r.name, rate: r.rate, region: r.region ?? "US", is_active: r.is_active, applies_to_shipping: r.applies_to_shipping });
    setDialog({ open: true, rate: r });
  };

  const submit = () =>
    save.mutate({
      name: form.name,
      rate: Number(form.rate),
      region: form.region || null,
      is_active: form.is_active,
      applies_to_shipping: form.applies_to_shipping,
    });

  const active = rates.filter((r) => r.is_active);
  const inactive = rates.filter((r) => !r.is_active);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Globe className="w-6 h-6 text-orange-500" /> Tax Rates by Country
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Active countries appear in the checkout country list. Inactive countries are hidden from buyers.
          </p>
        </div>
        <Button onClick={openCreate} className="bg-orange-500 hover:bg-orange-600">
          <Plus className="w-4 h-4 mr-2" /> Add Country
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Total Countries", value: rates.length, color: "text-gray-800" },
          { label: "Active (shown at checkout)", value: active.length, color: "text-green-600" },
          { label: "Inactive (hidden)", value: inactive.length, color: "text-gray-400" },
        ].map((s) => (
          <Card key={s.label} className="p-4 text-center">
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
          </Card>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-20 bg-gray-100 rounded-2xl animate-pulse" />)}</div>
      ) : rates.length === 0 ? (
        <Card className="p-12 text-center">
          <Globe className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 mb-4">No countries configured yet.</p>
          <Button onClick={openCreate}><Plus className="w-4 h-4 mr-2" /> Add Country</Button>
        </Card>
      ) : (
        <div className="space-y-3">
          {rates.map((r) => {
            const country = getCountry(r.region ?? "");
            return (
              <Card key={r.id} className={`p-4 flex items-center gap-4 transition-all ${!r.is_active ? "opacity-60" : ""}`}>
                {/* Flag */}
                <div className="w-12 h-12 rounded-xl bg-gray-50 flex items-center justify-center text-2xl shrink-0 border border-gray-100">
                  {country?.flag ?? "🌐"}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-gray-900">
                      {country?.name ?? r.region ?? "Global"}
                    </p>
                    {r.is_active ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
                        <CheckCircle className="w-3 h-3" /> Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                        <XCircle className="w-3 h-3" /> Inactive
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-500 mt-0.5">
                    {r.name} · <span className="font-semibold text-orange-600">{r.rate}%</span>
                    {r.applies_to_shipping ? " · Incl. shipping" : ""}
                    {r.region && <span className="text-gray-400 ml-2">{r.region}</span>}
                  </p>
                </div>

                {/* Enable/disable toggle */}
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs text-gray-400 hidden sm:block">{r.is_active ? "Shown at checkout" : "Hidden"}</span>
                  <Switch
                    checked={r.is_active}
                    onCheckedChange={(v) => toggleActive.mutate({ id: r.id, is_active: v })}
                  />
                </div>

                {/* Edit / Delete */}
                <div className="flex items-center gap-1 shrink-0">
                  <Button variant="ghost" size="icon" onClick={() => openEdit(r)}>
                    <Pencil className="w-4 h-4 text-gray-500" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => setToDelete(r)}>
                    <Trash2 className="w-4 h-4 text-red-400" />
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Add / Edit dialog */}
      <Dialog open={dialog.open} onOpenChange={(o) => setDialog({ open: o })}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{dialog.rate ? "Edit Country Tax Rate" : "Add Country"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {/* Country picker */}
            <div className="space-y-1.5">
              <Label>Country *</Label>
              <select
                value={form.region}
                onChange={(e) => {
                  const code = e.target.value;
                  const c = getCountry(code);
                  setForm((f) => ({ ...f, region: code, name: f.name || (c ? taxNameFor(code) : f.name) }));
                }}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300 bg-white"
              >
                <option value="">Select a country…</option>
                {WORLD_COUNTRIES.filter((c) => {
                  const used = usedCodes(rates, dialog.rate?.id);
                  return !used.has(c.code);
                }).map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.flag} {c.name} ({c.code})
                  </option>
                ))}
              </select>
            </div>

            {/* Tax name */}
            <div className="space-y-1.5">
              <Label>Tax Name *</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="e.g. Sales Tax, VAT, GST"
              />
            </div>

            {/* Rate */}
            <div className="space-y-1.5">
              <Label>Rate (%)</Label>
              <div className="relative">
                <Input
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={form.rate}
                  onChange={(e) => setForm((f) => ({ ...f, rate: Number(e.target.value) }))}
                  className="pr-8"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">%</span>
              </div>
            </div>

            <div className="flex items-center justify-between py-1">
              <div>
                <p className="text-sm font-medium text-gray-700">Apply to shipping</p>
                <p className="text-xs text-gray-400">Tax will be calculated on the shipping cost too</p>
              </div>
              <Switch checked={form.applies_to_shipping} onCheckedChange={(v) => setForm((f) => ({ ...f, applies_to_shipping: v }))} />
            </div>

            <div className="flex items-center justify-between py-1">
              <div>
                <p className="text-sm font-medium text-gray-700">Active (shown at checkout)</p>
                <p className="text-xs text-gray-400">Buyers can select this country during checkout</p>
              </div>
              <Switch checked={form.is_active} onCheckedChange={(v) => setForm((f) => ({ ...f, is_active: v }))} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialog({ open: false })}>Cancel</Button>
            <Button
              onClick={submit}
              disabled={!form.name || !form.region || save.isPending}
              className="bg-orange-500 hover:bg-orange-600"
            >
              {save.isPending ? "Saving…" : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove country?</AlertDialogTitle>
            <AlertDialogDescription>
              Remove {getCountry(toDelete?.region ?? "")?.name ?? toDelete?.region} ({toDelete?.name} {toDelete?.rate}%)?
              Buyers will no longer be able to select this country at checkout.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => toDelete && remove.mutate(toDelete.id)} className="bg-red-600 hover:bg-red-700">
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function taxNameFor(code: string): string {
  const map: Record<string, string> = {
    US: "Sales Tax", CA: "HST", GB: "VAT", AU: "GST", NZ: "GST",
    DE: "MwSt", FR: "TVA", ES: "IVA", IT: "IVA", PT: "IVA",
    IN: "GST", SG: "GST", MY: "SST", JP: "Consumption Tax",
    KR: "VAT", CN: "VAT", BR: "ICMS", MX: "IVA", AR: "IVA",
    ZA: "VAT", NG: "VAT", KE: "VAT", SA: "VAT", AE: "VAT",
    CH: "MWST", SE: "MOMS", NO: "MVA", DK: "MOMS", FI: "ALV",
  };
  return map[code] ?? "Tax";
}
