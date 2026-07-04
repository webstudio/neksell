import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Ruler, Plus, Pencil, Trash2 } from "lucide-react";

const TOKEN = () => localStorage.getItem("token");
async function apiFetch(path: string, opts: RequestInit = {}) {
  const r = await fetch(`/api${path}`, {
    ...opts,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${TOKEN()}`, ...(opts.headers ?? {}) },
  });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

type Unit = { id: number; name: string; abbreviation: string | null; type: string; sort_order: number };

const UNIT_TYPES = ["general", "quantity", "weight", "volume", "dimension"];
const TYPE_STYLE: Record<string, { cls: string; label: string }> = {
  general:   { cls: "bg-gray-100 text-gray-600",     label: "General"   },
  quantity:  { cls: "bg-emerald-100 text-emerald-700", label: "Quantity" },
  weight:    { cls: "bg-amber-100 text-amber-700",    label: "Weight"    },
  volume:    { cls: "bg-blue-100 text-blue-700",      label: "Volume"    },
  dimension: { cls: "bg-purple-100 text-purple-700",  label: "Dimension" },
};

type FormState = { name: string; abbreviation: string; type: string; sort_order: string };
const EMPTY: FormState = { name: "", abbreviation: "", type: "general", sort_order: "0" };

export default function AdminUnits() {
  const qc = useQueryClient();
  const { toast } = useToast();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Unit | null>(null);
  const [deleting, setDeleting] = useState<Unit | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [typeFilter, setTypeFilter] = useState("all");

  const { data: units = [], isLoading } = useQuery<Unit[]>({
    queryKey: ["admin-units"],
    queryFn: () => apiFetch("/units"),
  });

  const upsert = useMutation({
    mutationFn: (data: FormState) => {
      const payload = { name: data.name, abbreviation: data.abbreviation || null, type: data.type, sort_order: Number(data.sort_order) };
      return editing
        ? apiFetch(`/units/${editing.id}`, { method: "PATCH", body: JSON.stringify(payload) })
        : apiFetch("/units", { method: "POST", body: JSON.stringify(payload) });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-units"] });
      toast({ title: editing ? "Unit updated" : "Unit created" });
      closeDialog();
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const remove = useMutation({
    mutationFn: (id: number) => apiFetch(`/units/${id}`, { method: "DELETE" }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-units"] }); toast({ title: "Unit deleted" }); setDeleting(null); },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  function openNew() { setEditing(null); setForm(EMPTY); setDialogOpen(true); }
  function openEdit(u: Unit) {
    setEditing(u);
    setForm({ name: u.name, abbreviation: u.abbreviation ?? "", type: u.type, sort_order: String(u.sort_order) });
    setDialogOpen(true);
  }
  function closeDialog() { setDialogOpen(false); setEditing(null); setForm(EMPTY); }

  const filtered = typeFilter === "all" ? units : units.filter((u) => u.type === typeFilter);
  const grouped = UNIT_TYPES.reduce((acc, t) => {
    acc[t] = units.filter((u) => u.type === t);
    return acc;
  }, {} as Record<string, Unit[]>);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Units of Measure</h1>
          <p className="text-sm text-gray-400 mt-0.5">{units.length} units across {UNIT_TYPES.length} types</p>
        </div>
        <Button onClick={openNew} className="bg-orange-500 hover:bg-orange-600 gap-2">
          <Plus className="w-4 h-4" /> New Unit
        </Button>
      </div>

      {/* Type cards */}
      <div className="grid grid-cols-5 gap-3">
        {UNIT_TYPES.map((t) => {
          const st = TYPE_STYLE[t];
          return (
            <button
              key={t}
              onClick={() => setTypeFilter(typeFilter === t ? "all" : t)}
              className={`p-4 rounded-xl border text-left transition-all ${typeFilter === t ? "border-orange-400 bg-orange-50" : "bg-white border-gray-100 hover:border-gray-200"} shadow-sm`}
            >
              <p className={`text-xs font-semibold px-2 py-0.5 rounded-full inline-block mb-2 ${st.cls}`}>{st.label}</p>
              <p className="text-2xl font-bold text-gray-800">{grouped[t]?.length ?? 0}</p>
            </button>
          );
        })}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-5 py-3 border-b border-gray-50 flex items-center gap-2">
          <span className="text-sm font-medium text-gray-700">
            {typeFilter === "all" ? `All units (${units.length})` : `${TYPE_STYLE[typeFilter]?.label} units (${filtered.length})`}
          </span>
          {typeFilter !== "all" && (
            <button onClick={() => setTypeFilter("all")} className="text-xs text-gray-400 hover:text-gray-600 underline ml-1">Show all</button>
          )}
        </div>
        {isLoading ? (
          <div className="p-12 text-center text-gray-400">Loading…</div>
        ) : filtered.length === 0 ? (
          <div className="p-16 text-center">
            <Ruler className="w-10 h-10 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-400">No units found</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                {["Name", "Abbreviation", "Type", "Sort Order", "Actions"].map((h) => (
                  <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((u) => {
                const st = TYPE_STYLE[u.type] ?? TYPE_STYLE.general;
                return (
                  <tr key={u.id} className="hover:bg-gray-50 transition-colors group">
                    <td className="px-5 py-3.5 font-semibold text-gray-800">{u.name}</td>
                    <td className="px-5 py-3.5">
                      {u.abbreviation ? (
                        <span className="font-mono text-sm bg-gray-100 text-gray-700 px-2 py-0.5 rounded">{u.abbreviation}</span>
                      ) : (
                        <span className="text-gray-300">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${st.cls}`}>{st.label}</span>
                    </td>
                    <td className="px-5 py-3.5 text-gray-400 text-xs">{u.sort_order}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => openEdit(u)} className="p-1.5 rounded-md text-gray-400 hover:text-orange-500 hover:bg-orange-50 transition-colors">
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => setDeleting(u)} className="p-1.5 rounded-md text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Dialog */}
      <Dialog open={dialogOpen} onOpenChange={(o) => { if (!o) closeDialog(); }}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Unit" : "New Unit"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-1">
            <div className="space-y-1.5">
              <Label>Name <span className="text-red-400">*</span></Label>
              <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="e.g. Kilogram" />
            </div>
            <div className="space-y-1.5">
              <Label>Abbreviation</Label>
              <Input value={form.abbreviation} onChange={(e) => setForm((f) => ({ ...f, abbreviation: e.target.value }))} placeholder="e.g. kg" />
            </div>
            <div className="space-y-1.5">
              <Label>Type</Label>
              <select
                value={form.type}
                onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-300 bg-white"
              >
                {UNIT_TYPES.map((t) => <option key={t} value={t}>{TYPE_STYLE[t]?.label ?? t}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>Sort Order</Label>
              <Input type="number" value={form.sort_order} onChange={(e) => setForm((f) => ({ ...f, sort_order: e.target.value }))} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog}>Cancel</Button>
            <Button
              onClick={() => upsert.mutate(form)}
              disabled={upsert.isPending || !form.name.trim()}
              className="bg-orange-500 hover:bg-orange-600"
            >
              {upsert.isPending ? "Saving…" : editing ? "Save Changes" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirm */}
      <AlertDialog open={!!deleting} onOpenChange={(o) => { if (!o) setDeleting(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete "{deleting?.name}"?</AlertDialogTitle>
            <AlertDialogDescription>Products currently using this unit will keep their existing unit value as text.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-red-600 hover:bg-red-700" onClick={() => deleting && remove.mutate(deleting.id)}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
