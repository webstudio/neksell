import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2, Tag, Copy } from "lucide-react";

const TOKEN = () => localStorage.getItem("token");
async function apiFetch(path: string, opts: RequestInit = {}) {
  const r = await fetch(`/api${path}`, {
    ...opts,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${TOKEN()}`, ...(opts.headers ?? {}) },
  });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

type Coupon = { id: number; code: string; description?: string; discount_type: string; discount_value: number; min_order_amount?: number; max_discount?: number; is_active: boolean; expires_at?: string; seller_id?: number; usage_count: number; max_uses?: number; created_at: string };

const emptyForm = { code: "", description: "", discount_type: "percentage", discount_value: 10, min_order_amount: "", max_discount: "", is_active: true, expires_at: "", max_uses: "" };

function randomCode() {
  return Math.random().toString(36).substring(2, 10).toUpperCase();
}

export default function AdminPromoCodes() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [dialog, setDialog] = useState<{ open: boolean; coupon?: Coupon }>({ open: false });
  const [toDelete, setToDelete] = useState<Coupon | null>(null);
  const [form, setForm] = useState(emptyForm);

  const { data, isLoading } = useQuery({ queryKey: ["admin/coupons"], queryFn: () => apiFetch("/admin/coupons") });
  const coupons: Coupon[] = data?.coupons ?? [];

  const save = useMutation({
    mutationFn: (body: object) => dialog.coupon
      ? apiFetch(`/admin/coupons/${dialog.coupon.id}`, { method: "PATCH", body: JSON.stringify(body) })
      : apiFetch("/admin/coupons", { method: "POST", body: JSON.stringify(body) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin/coupons"] }); setDialog({ open: false }); toast({ title: "Promo code saved" }); },
    onError: (e) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const remove = useMutation({
    mutationFn: (id: number) => apiFetch(`/admin/coupons/${id}`, { method: "DELETE" }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin/coupons"] }); setToDelete(null); toast({ title: "Promo code deleted" }); },
    onError: (e) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const openCreate = () => { setForm({ ...emptyForm, code: randomCode() }); setDialog({ open: true }); };
  const openEdit = (c: Coupon) => {
    setForm({ code: c.code, description: c.description ?? "", discount_type: c.discount_type, discount_value: c.discount_value, min_order_amount: c.min_order_amount?.toString() ?? "", max_discount: c.max_discount?.toString() ?? "", is_active: c.is_active, expires_at: c.expires_at ? c.expires_at.split("T")[0] : "", max_uses: c.max_uses?.toString() ?? "" });
    setDialog({ open: true, coupon: c });
  };

  const submit = () => save.mutate({
    code: form.code, description: form.description || null,
    discount_type: form.discount_type, discount_value: Number(form.discount_value),
    min_order_amount: form.min_order_amount ? Number(form.min_order_amount) : null,
    max_discount: form.max_discount ? Number(form.max_discount) : null,
    is_active: form.is_active,
    expires_at: form.expires_at || null,
    max_uses: form.max_uses ? Number(form.max_uses) : null,
  });

  const copyCode = (code: string) => { navigator.clipboard.writeText(code); toast({ title: "Code copied!" }); };

  const isExpired = (c: Coupon) => c.expires_at && new Date(c.expires_at) < new Date();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Promo Codes</h1>
          <p className="text-sm text-gray-500 mt-0.5">Manage discount coupons and promotional codes</p>
        </div>
        <Button onClick={openCreate}><Plus className="w-4 h-4 mr-2" />Create Code</Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-20 bg-gray-100 rounded-xl animate-pulse" />)}</div>
      ) : coupons.length === 0 ? (
        <Card className="p-12 text-center">
          <Tag className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No promo codes yet.</p>
          <Button className="mt-4" onClick={openCreate}><Plus className="w-4 h-4 mr-2" />Create Code</Button>
        </Card>
      ) : (
        <div className="space-y-3">
          {coupons.map((c) => (
            <Card key={c.id} className="p-4 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center shrink-0">
                <Tag className="w-5 h-5 text-orange-500" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-gray-900">{c.code}</span>
                  <button onClick={() => copyCode(c.code)} className="text-gray-400 hover:text-orange-500 transition-colors"><Copy className="w-3.5 h-3.5" /></button>
                  {c.seller_id && <Badge variant="outline" className="text-xs">Vendor</Badge>}
                </div>
                <p className="text-sm text-gray-500">
                  {c.discount_type === "percentage" ? `${c.discount_value}% off` : `$${c.discount_value} off`}
                  {c.min_order_amount ? ` · Min $${c.min_order_amount}` : ""}
                  {c.max_discount ? ` · Max $${c.max_discount}` : ""}
                  {c.expires_at ? ` · Expires ${new Date(c.expires_at).toLocaleDateString()}` : ""}
                </p>
                <p className="text-xs text-gray-400">Used: {c.usage_count}{c.max_uses ? `/${c.max_uses}` : ""} times</p>
              </div>
              <div className="flex items-center gap-2">
                {isExpired(c) ? <Badge variant="destructive" className="text-xs">Expired</Badge> : <Badge variant={c.is_active ? "default" : "secondary"} className="text-xs">{c.is_active ? "Active" : "Inactive"}</Badge>}
                <Button variant="ghost" size="icon" onClick={() => openEdit(c)}><Pencil className="w-4 h-4" /></Button>
                <Button variant="ghost" size="icon" onClick={() => setToDelete(c)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={dialog.open} onOpenChange={(o) => setDialog({ open: o })}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>{dialog.coupon ? "Edit Promo Code" : "New Promo Code"}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <Label>Code *</Label>
              <div className="flex gap-2">
                <Input value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))} placeholder="SAVE20" className="font-mono" />
                <Button variant="outline" type="button" onClick={() => setForm(f => ({ ...f, code: randomCode() }))}>Generate</Button>
              </div>
            </div>
            <div className="space-y-1"><Label>Description</Label><Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Optional internal note" rows={2} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Discount Type</Label>
                <Select value={form.discount_type} onValueChange={v => setForm(f => ({ ...f, discount_type: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="percentage">Percentage (%)</SelectItem><SelectItem value="fixed">Fixed Amount ($)</SelectItem></SelectContent>
                </Select>
              </div>
              <div className="space-y-1"><Label>Value</Label><Input type="number" min="0" step="0.01" value={form.discount_value} onChange={e => setForm(f => ({ ...f, discount_value: Number(e.target.value) }))} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1"><Label>Min order ($)</Label><Input type="number" min="0" value={form.min_order_amount} onChange={e => setForm(f => ({ ...f, min_order_amount: e.target.value }))} placeholder="Optional" /></div>
              <div className="space-y-1"><Label>Max discount ($)</Label><Input type="number" min="0" value={form.max_discount} onChange={e => setForm(f => ({ ...f, max_discount: e.target.value }))} placeholder="Optional" /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1"><Label>Expires</Label><Input type="date" value={form.expires_at} onChange={e => setForm(f => ({ ...f, expires_at: e.target.value }))} /></div>
              <div className="space-y-1"><Label>Max uses</Label><Input type="number" min="0" value={form.max_uses} onChange={e => setForm(f => ({ ...f, max_uses: e.target.value }))} placeholder="Unlimited" /></div>
            </div>
            <div className="flex items-center gap-3"><Switch checked={form.is_active} onCheckedChange={v => setForm(f => ({ ...f, is_active: v }))} /><Label>Active</Label></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialog({ open: false })}>Cancel</Button>
            <Button onClick={submit} disabled={!form.code || !form.discount_value || save.isPending}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Delete promo code?</AlertDialogTitle><AlertDialogDescription>Remove code "{toDelete?.code}"? This cannot be undone.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => toDelete && remove.mutate(toDelete.id)} className="bg-red-600 hover:bg-red-700">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
