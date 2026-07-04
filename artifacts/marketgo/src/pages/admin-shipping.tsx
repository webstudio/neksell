import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2, ChevronRight, ChevronDown, Truck, Globe } from "lucide-react";

const TOKEN = () => localStorage.getItem("token");
async function apiFetch(path: string, opts: RequestInit = {}) {
  const r = await fetch(`/api${path}`, {
    ...opts,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${TOKEN()}`, ...(opts.headers ?? {}) },
  });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

type Zone = { id: number; name: string; description?: string; countries: string[]; is_active: boolean };
type Method = { id: number; zone_id: number; name: string; description?: string; carrier?: string; price: number; estimated_days_min: number; estimated_days_max: number; is_free_above?: number; is_active: boolean };

const emptyZone = { name: "", description: "", countries: "", is_active: true };
const emptyMethod = { name: "", description: "", carrier: "", price: 0, estimated_days_min: 1, estimated_days_max: 7, is_free_above: "", is_active: true };

export default function AdminShipping() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [expandedZone, setExpandedZone] = useState<number | null>(null);
  const [zoneDialog, setZoneDialog] = useState<{ open: boolean; zone?: Zone }>({ open: false });
  const [methodDialog, setMethodDialog] = useState<{ open: boolean; zoneId?: number; method?: Method }>({ open: false });
  const [deleteZone, setDeleteZone] = useState<Zone | null>(null);
  const [deleteMethod, setDeleteMethod] = useState<Method | null>(null);
  const [zoneForm, setZoneForm] = useState(emptyZone);
  const [methodForm, setMethodForm] = useState(emptyMethod);

  const { data, isLoading } = useQuery({ queryKey: ["admin/shipping/zones"], queryFn: () => apiFetch("/admin/shipping/zones") });
  const { data: methodsData } = useQuery({
    queryKey: ["admin/shipping/methods", expandedZone],
    queryFn: () => apiFetch(`/admin/shipping/zones/${expandedZone}/methods`),
    enabled: !!expandedZone,
  });

  const zones: Zone[] = data?.zones ?? [];
  const methods: Method[] = methodsData?.methods ?? [];

  const saveZone = useMutation({
    mutationFn: (body: object) => zoneDialog.zone
      ? apiFetch(`/admin/shipping/zones/${zoneDialog.zone.id}`, { method: "PATCH", body: JSON.stringify(body) })
      : apiFetch("/admin/shipping/zones", { method: "POST", body: JSON.stringify(body) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin/shipping/zones"] }); setZoneDialog({ open: false }); toast({ title: "Zone saved" }); },
    onError: (e) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const removeZone = useMutation({
    mutationFn: (id: number) => apiFetch(`/admin/shipping/zones/${id}`, { method: "DELETE" }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin/shipping/zones"] }); setDeleteZone(null); toast({ title: "Zone deleted" }); },
    onError: (e) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const saveMethod = useMutation({
    mutationFn: (body: object) => methodDialog.method
      ? apiFetch(`/admin/shipping/methods/${methodDialog.method.id}`, { method: "PATCH", body: JSON.stringify(body) })
      : apiFetch(`/admin/shipping/zones/${methodDialog.zoneId}/methods`, { method: "POST", body: JSON.stringify(body) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin/shipping/methods", expandedZone] });
      setMethodDialog({ open: false });
      toast({ title: "Shipping method saved" });
    },
    onError: (e) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const removeMethod = useMutation({
    mutationFn: (id: number) => apiFetch(`/admin/shipping/methods/${id}`, { method: "DELETE" }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin/shipping/methods", expandedZone] }); setDeleteMethod(null); toast({ title: "Method deleted" }); },
    onError: (e) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const openZoneCreate = () => { setZoneForm(emptyZone); setZoneDialog({ open: true }); };
  const openZoneEdit = (z: Zone) => { setZoneForm({ name: z.name, description: z.description ?? "", countries: z.countries.join(", "), is_active: z.is_active }); setZoneDialog({ open: true, zone: z }); };
  const openMethodCreate = (zoneId: number) => { setMethodForm(emptyMethod); setMethodDialog({ open: true, zoneId }); };
  const openMethodEdit = (m: Method) => { setMethodForm({ name: m.name, description: m.description ?? "", carrier: m.carrier ?? "", price: m.price, estimated_days_min: m.estimated_days_min, estimated_days_max: m.estimated_days_max, is_free_above: m.is_free_above?.toString() ?? "", is_active: m.is_active }); setMethodDialog({ open: true, method: m }); };

  const submitZone = () => saveZone.mutate({
    name: zoneForm.name, description: zoneForm.description || null,
    countries: zoneForm.countries.split(",").map((c) => c.trim()).filter(Boolean),
    is_active: zoneForm.is_active,
  });

  const submitMethod = () => saveMethod.mutate({
    name: methodForm.name, description: methodForm.description || null,
    carrier: methodForm.carrier || null, price: Number(methodForm.price),
    estimated_days_min: Number(methodForm.estimated_days_min),
    estimated_days_max: Number(methodForm.estimated_days_max),
    is_free_above: methodForm.is_free_above ? Number(methodForm.is_free_above) : null,
    is_active: methodForm.is_active,
  });

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Shipping</h1>
          <p className="text-sm text-gray-500 mt-0.5">Manage shipping zones and delivery methods</p>
        </div>
        <Button onClick={openZoneCreate}><Plus className="w-4 h-4 mr-2" />Add Zone</Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />)}</div>
      ) : zones.length === 0 ? (
        <Card className="p-12 text-center">
          <Globe className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No shipping zones yet. Create your first zone to get started.</p>
          <Button className="mt-4" onClick={openZoneCreate}><Plus className="w-4 h-4 mr-2" />Add Zone</Button>
        </Card>
      ) : (
        <div className="space-y-3">
          {zones.map((zone) => (
            <Card key={zone.id} className="overflow-hidden">
              <div className="p-4 flex items-center gap-3 cursor-pointer hover:bg-gray-50" onClick={() => setExpandedZone(expandedZone === zone.id ? null : zone.id)}>
                {expandedZone === zone.id ? <ChevronDown className="w-4 h-4 text-gray-400 shrink-0" /> : <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />}
                <Globe className="w-4 h-4 text-orange-500 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-800">{zone.name}</p>
                  {zone.description && <p className="text-xs text-gray-400">{zone.description}</p>}
                  {zone.countries.length > 0 && (
                    <p className="text-xs text-gray-400 mt-0.5">{zone.countries.slice(0, 5).join(", ")}{zone.countries.length > 5 ? ` +${zone.countries.length - 5} more` : ""}</p>
                  )}
                </div>
                <Badge variant={zone.is_active ? "default" : "secondary"}>{zone.is_active ? "Active" : "Inactive"}</Badge>
                <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                  <Button variant="ghost" size="icon" onClick={() => openZoneEdit(zone)}><Pencil className="w-4 h-4" /></Button>
                  <Button variant="ghost" size="icon" onClick={() => setDeleteZone(zone)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
                </div>
              </div>
              {expandedZone === zone.id && (
                <div className="border-t border-gray-100 px-4 py-3 bg-gray-50">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-sm font-semibold text-gray-700 flex items-center gap-2"><Truck className="w-4 h-4" />Shipping Methods</p>
                    <Button size="sm" variant="outline" onClick={() => openMethodCreate(zone.id)}><Plus className="w-3.5 h-3.5 mr-1" />Add Method</Button>
                  </div>
                  {methods.length === 0 ? (
                    <p className="text-xs text-gray-400 text-center py-4">No methods yet. Add a shipping method for this zone.</p>
                  ) : (
                    <div className="space-y-2">
                      {methods.filter(m => m.zone_id === zone.id).map((m) => (
                        <div key={m.id} className="bg-white border border-gray-200 rounded-lg p-3 flex items-center gap-3">
                          <Truck className="w-4 h-4 text-gray-400 shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-800">{m.name}{m.carrier ? ` · ${m.carrier}` : ""}</p>
                            <p className="text-xs text-gray-400">${m.price.toFixed(2)} · {m.estimated_days_min}–{m.estimated_days_max} days{m.is_free_above ? ` · Free above $${m.is_free_above}` : ""}</p>
                          </div>
                          <Badge variant={m.is_active ? "default" : "secondary"} className="text-xs">{m.is_active ? "Active" : "Off"}</Badge>
                          <Button variant="ghost" size="icon" onClick={() => openMethodEdit(m)}><Pencil className="w-3.5 h-3.5" /></Button>
                          <Button variant="ghost" size="icon" onClick={() => setDeleteMethod(m)}><Trash2 className="w-3.5 h-3.5 text-red-500" /></Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* Zone Dialog */}
      <Dialog open={zoneDialog.open} onOpenChange={(o) => setZoneDialog({ open: o })}>
        <DialogContent>
          <DialogHeader><DialogTitle>{zoneDialog.zone ? "Edit Zone" : "New Shipping Zone"}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1"><Label>Name *</Label><Input value={zoneForm.name} onChange={e => setZoneForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. North America" /></div>
            <div className="space-y-1"><Label>Description</Label><Input value={zoneForm.description} onChange={e => setZoneForm(f => ({ ...f, description: e.target.value }))} placeholder="Optional" /></div>
            <div className="space-y-1"><Label>Countries (comma-separated)</Label><Textarea value={zoneForm.countries} onChange={e => setZoneForm(f => ({ ...f, countries: e.target.value }))} placeholder="US, CA, MX" rows={2} /></div>
            <div className="flex items-center gap-3"><Switch checked={zoneForm.is_active} onCheckedChange={v => setZoneForm(f => ({ ...f, is_active: v }))} /><Label>Active</Label></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setZoneDialog({ open: false })}>Cancel</Button>
            <Button onClick={submitZone} disabled={!zoneForm.name || saveZone.isPending}>Save Zone</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Method Dialog */}
      <Dialog open={methodDialog.open} onOpenChange={(o) => setMethodDialog({ open: o })}>
        <DialogContent>
          <DialogHeader><DialogTitle>{methodDialog.method ? "Edit Method" : "New Shipping Method"}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1"><Label>Name *</Label><Input value={methodForm.name} onChange={e => setMethodForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Standard Shipping" /></div>
            <div className="space-y-1"><Label>Carrier</Label><Input value={methodForm.carrier} onChange={e => setMethodForm(f => ({ ...f, carrier: e.target.value }))} placeholder="e.g. FedEx, UPS" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1"><Label>Price ($)</Label><Input type="number" min="0" step="0.01" value={methodForm.price} onChange={e => setMethodForm(f => ({ ...f, price: Number(e.target.value) }))} /></div>
              <div className="space-y-1"><Label>Free above ($)</Label><Input type="number" min="0" step="0.01" value={methodForm.is_free_above} onChange={e => setMethodForm(f => ({ ...f, is_free_above: e.target.value }))} placeholder="Optional" /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1"><Label>Min days</Label><Input type="number" min="0" value={methodForm.estimated_days_min} onChange={e => setMethodForm(f => ({ ...f, estimated_days_min: Number(e.target.value) }))} /></div>
              <div className="space-y-1"><Label>Max days</Label><Input type="number" min="0" value={methodForm.estimated_days_max} onChange={e => setMethodForm(f => ({ ...f, estimated_days_max: Number(e.target.value) }))} /></div>
            </div>
            <div className="flex items-center gap-3"><Switch checked={methodForm.is_active} onCheckedChange={v => setMethodForm(f => ({ ...f, is_active: v }))} /><Label>Active</Label></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setMethodDialog({ open: false })}>Cancel</Button>
            <Button onClick={submitMethod} disabled={!methodForm.name || saveMethod.isPending}>Save Method</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Zone */}
      <AlertDialog open={!!deleteZone} onOpenChange={(o) => !o && setDeleteZone(null)}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Delete zone?</AlertDialogTitle><AlertDialogDescription>This will also delete all shipping methods in "{deleteZone?.name}". This cannot be undone.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteZone && removeZone.mutate(deleteZone.id)} className="bg-red-600 hover:bg-red-700">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Method */}
      <AlertDialog open={!!deleteMethod} onOpenChange={(o) => !o && setDeleteMethod(null)}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Delete method?</AlertDialogTitle><AlertDialogDescription>Remove "{deleteMethod?.name}" from this zone?</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteMethod && removeMethod.mutate(deleteMethod.id)} className="bg-red-600 hover:bg-red-700">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
