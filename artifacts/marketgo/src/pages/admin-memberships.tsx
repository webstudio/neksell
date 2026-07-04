import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2, Crown, Users, Loader2, CheckCircle } from "lucide-react";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
const token = () => localStorage.getItem("token") ?? "";
const h = () => ({ "Content-Type": "application/json", Authorization: `Bearer ${token()}` });

type Plan = {
  id: number; name: string; slug: string; description: string | null;
  price: number; currency: string; interval: string;
  features: string[]; max_products: number | null; commission_rate: number | null;
  badge: string | null; is_active: boolean; trial_days: number; sort_order: number;
};

type Membership = {
  id: number; plan_name: string; status: string; seller_name: string | null;
  user_name: string | null; user_email: string | null;
  start_date: string; end_date: string; amount_paid: number; currency: string;
};

const emptyPlan = { name: "", slug: "", description: "", price: "0", currency: "USD", interval: "monthly", features: "", max_products: "", commission_rate: "", badge: "", trial_days: "0", sort_order: "0", is_active: true };

export default function AdminMemberships() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [tab, setTab] = useState("plans");
  const [openDialog, setOpenDialog] = useState(false);
  const [editing, setEditing] = useState<Plan | null>(null);
  const [form, setForm] = useState(emptyPlan);
  const f = (k: string, v: string | boolean) => setForm(p => ({ ...p, [k]: v }));

  const { data: plansData, isLoading: plansLoading } = useQuery<{ plans: Plan[] }>({
    queryKey: ["admin-membership-plans"],
    queryFn: () => fetch(`${BASE}/api/admin/membership-plans`, { headers: h() }).then(r => r.json()),
  });

  const { data: membershipsData, isLoading: memLoading } = useQuery<{ memberships: Membership[] }>({
    queryKey: ["admin-memberships"],
    queryFn: () => fetch(`${BASE}/api/admin/memberships`, { headers: h() }).then(r => r.json()),
    enabled: tab === "subscribers",
  });

  const buildBody = () => ({
    name: form.name, slug: form.slug || form.name.toLowerCase().replace(/\s+/g, "-"),
    description: form.description || null, price: Number(form.price),
    currency: form.currency, interval: form.interval,
    features: form.features.split("\n").filter(Boolean),
    max_products: form.max_products ? Number(form.max_products) : null,
    commission_rate: form.commission_rate ? Number(form.commission_rate) : null,
    badge: form.badge || null, trial_days: Number(form.trial_days),
    sort_order: Number(form.sort_order), is_active: form.is_active,
  });

  const savePlan = useMutation({
    mutationFn: () => editing
      ? fetch(`${BASE}/api/admin/membership-plans/${editing.id}`, { method: "PUT", headers: h(), body: JSON.stringify(buildBody()) }).then(r => r.json())
      : fetch(`${BASE}/api/admin/membership-plans`, { method: "POST", headers: h(), body: JSON.stringify(buildBody()) }).then(r => r.json()),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-membership-plans"] }); toast({ title: editing ? "Plan updated" : "Plan created" }); setOpenDialog(false); },
    onError: () => toast({ title: "Error saving plan", variant: "destructive" }),
  });

  const deletePlan = useMutation({
    mutationFn: (id: number) => fetch(`${BASE}/api/admin/membership-plans/${id}`, { method: "DELETE", headers: h() }).then(r => r.json()),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-membership-plans"] }); toast({ title: "Plan deleted" }); },
  });

  const updateMembership = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      fetch(`${BASE}/api/admin/memberships/${id}`, { method: "PATCH", headers: h(), body: JSON.stringify({ status }) }).then(r => r.json()),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-memberships"] }); toast({ title: "Updated" }); },
  });

  const openNew = () => { setEditing(null); setForm(emptyPlan); setOpenDialog(true); };
  const openEdit = (p: Plan) => {
    setEditing(p);
    setForm({
      name: p.name, slug: p.slug, description: p.description ?? "", price: String(p.price),
      currency: p.currency, interval: p.interval,
      features: (p.features ?? []).join("\n"),
      max_products: p.max_products != null ? String(p.max_products) : "",
      commission_rate: p.commission_rate != null ? String(p.commission_rate) : "",
      badge: p.badge ?? "", trial_days: String(p.trial_days), sort_order: String(p.sort_order),
      is_active: p.is_active,
    });
    setOpenDialog(true);
  };

  const plans = plansData?.plans ?? [];
  const memberships = membershipsData?.memberships ?? [];

  const statusBadge = (s: string) => {
    const map: Record<string, string> = { active: "bg-green-100 text-green-700", cancelled: "bg-gray-100 text-gray-600", expired: "bg-red-100 text-red-600" };
    return <Badge className={`${map[s] ?? "bg-gray-100 text-gray-600"} border-0 capitalize`}>{s}</Badge>;
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2"><Crown className="w-6 h-6 text-orange-500" /> Membership Management</h1>
          <p className="text-gray-500 text-sm mt-1">Create plans and manage seller subscriptions.</p>
        </div>
        <Button onClick={openNew} className="gap-2 bg-orange-500 hover:bg-orange-600">
          <Plus className="w-4 h-4" /> New Plan
        </Button>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="mb-6">
          <TabsTrigger value="plans" className="gap-2"><Crown className="w-4 h-4" /> Plans ({plans.length})</TabsTrigger>
          <TabsTrigger value="subscribers" className="gap-2"><Users className="w-4 h-4" /> Subscribers</TabsTrigger>
        </TabsList>

        <TabsContent value="plans">
          {plansLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">{[1,2,3].map(i => <div key={i} className="h-48 bg-muted animate-pulse rounded-xl" />)}</div>
          ) : plans.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <Crown className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="font-medium">No plans yet</p>
              <p className="text-sm">Create your first membership plan to get started.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {plans.map(plan => (
                <div key={plan.id} className={`rounded-xl border ${plan.is_active ? "border-gray-200" : "border-dashed border-gray-200 opacity-60"} bg-white p-5 flex flex-col`}>
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-bold text-gray-900">{plan.name}</h3>
                      {plan.badge && <span className="text-xs font-medium text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full">{plan.badge}</span>}
                    </div>
                    <div className="flex items-center gap-1">
                      <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => openEdit(plan)}><Pencil className="w-3.5 h-3.5" /></Button>
                      <Button size="icon" variant="ghost" className="h-7 w-7 text-red-500 hover:text-red-600" onClick={() => deletePlan.mutate(plan.id)}><Trash2 className="w-3.5 h-3.5" /></Button>
                    </div>
                  </div>
                  <div className="mb-3">
                    <span className="text-2xl font-extrabold">${plan.price}</span>
                    <span className="text-gray-500 text-sm">/{plan.interval}</span>
                  </div>
                  <ul className="space-y-1 flex-1 mb-4">
                    {(plan.features ?? []).slice(0, 4).map((f, i) => (
                      <li key={i} className="flex items-center gap-1.5 text-xs text-gray-600"><CheckCircle className="w-3 h-3 text-green-500 shrink-0" />{f}</li>
                    ))}
                    {plan.max_products != null && <li className="flex items-center gap-1.5 text-xs text-gray-600"><CheckCircle className="w-3 h-3 text-green-500 shrink-0" />Up to {plan.max_products} products</li>}
                  </ul>
                  <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                    <span className="text-xs text-gray-400">Sort: {plan.sort_order}</span>
                    <Badge className={plan.is_active ? "bg-green-100 text-green-700 border-0" : "bg-gray-100 text-gray-500 border-0"}>
                      {plan.is_active ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="subscribers">
          {memLoading ? (
            <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-16 bg-muted animate-pulse rounded-xl" />)}</div>
          ) : memberships.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="font-medium">No subscriptions yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-gray-100 bg-white">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-gray-600 text-xs uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3 text-left">Seller</th>
                    <th className="px-4 py-3 text-left">Plan</th>
                    <th className="px-4 py-3 text-left">Status</th>
                    <th className="px-4 py-3 text-left">Expires</th>
                    <th className="px-4 py-3 text-right">Paid</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {memberships.map(m => (
                    <tr key={m.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-900">{m.seller_name ?? m.user_name ?? "—"}</p>
                        <p className="text-xs text-gray-400">{m.user_email}</p>
                      </td>
                      <td className="px-4 py-3 font-medium">{m.plan_name}</td>
                      <td className="px-4 py-3">{statusBadge(m.status)}</td>
                      <td className="px-4 py-3 text-gray-600">{new Date(m.end_date).toLocaleDateString()}</td>
                      <td className="px-4 py-3 text-right font-semibold">${m.amount_paid.toFixed(2)}</td>
                      <td className="px-4 py-3 text-right">
                        {m.status === "active" && (
                          <Button size="sm" variant="ghost" className="text-red-500 hover:text-red-600 text-xs h-7"
                            onClick={() => updateMembership.mutate({ id: m.id, status: "cancelled" })}>
                            Cancel
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Plan form dialog */}
      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Plan" : "Create New Plan"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Plan Name *</Label>
                <Input value={form.name} onChange={e => f("name", e.target.value)} placeholder="Professional" />
              </div>
              <div className="space-y-1.5">
                <Label>Slug</Label>
                <Input value={form.slug} onChange={e => f("slug", e.target.value)} placeholder="professional" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Description</Label>
              <Textarea value={form.description} onChange={e => f("description", e.target.value)} rows={2} />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label>Price *</Label>
                <Input type="number" min="0" step="0.01" value={form.price} onChange={e => f("price", e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Currency</Label>
                <Input value={form.currency} onChange={e => f("currency", e.target.value)} placeholder="USD" />
              </div>
              <div className="space-y-1.5">
                <Label>Billing</Label>
                <Select value={form.interval} onValueChange={v => f("interval", v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="monthly">Monthly</SelectItem>
                    <SelectItem value="yearly">Yearly</SelectItem>
                    <SelectItem value="lifetime">Lifetime</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Features (one per line)</Label>
              <Textarea value={form.features} onChange={e => f("features", e.target.value)} rows={4} placeholder={"Up to 50 products\nAnalytics dashboard\nPriority support"} />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label>Max Products</Label>
                <Input type="number" min="0" value={form.max_products} onChange={e => f("max_products", e.target.value)} placeholder="Unlimited" />
              </div>
              <div className="space-y-1.5">
                <Label>Commission %</Label>
                <Input type="number" min="0" max="100" step="0.1" value={form.commission_rate} onChange={e => f("commission_rate", e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Trial Days</Label>
                <Input type="number" min="0" value={form.trial_days} onChange={e => f("trial_days", e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Badge Text</Label>
                <Input value={form.badge} onChange={e => f("badge", e.target.value)} placeholder="Most Popular" />
              </div>
              <div className="space-y-1.5">
                <Label>Sort Order</Label>
                <Input type="number" value={form.sort_order} onChange={e => f("sort_order", e.target.value)} />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={form.is_active} onCheckedChange={v => f("is_active", v)} id="is_active" />
              <Label htmlFor="is_active">Active (visible to sellers)</Label>
            </div>
            <div className="flex gap-3 pt-2">
              <Button variant="outline" className="flex-1" onClick={() => setOpenDialog(false)}>Cancel</Button>
              <Button className="flex-1 bg-orange-500 hover:bg-orange-600" disabled={savePlan.isPending || !form.name} onClick={() => savePlan.mutate()}>
                {savePlan.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                {editing ? "Update Plan" : "Create Plan"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
