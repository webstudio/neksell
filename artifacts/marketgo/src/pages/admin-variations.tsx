import { useState, useRef } from "react";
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
import { Layers, Plus, Pencil, Trash2, X, Tag } from "lucide-react";

const TOKEN = () => localStorage.getItem("token");
async function apiFetch(path: string, opts: RequestInit = {}) {
  const r = await fetch(`/api${path}`, {
    ...opts,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${TOKEN()}`, ...(opts.headers ?? {}) },
  });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

type VariationType = { id: number; name: string; values: string[]; sort_order: number };

type FormState = { name: string; values: string[]; sort_order: string };
const EMPTY: FormState = { name: "", values: [], sort_order: "0" };

const PALETTE = [
  "bg-red-100 text-red-700", "bg-orange-100 text-orange-700", "bg-amber-100 text-amber-700",
  "bg-emerald-100 text-emerald-700", "bg-blue-100 text-blue-700", "bg-purple-100 text-purple-700",
  "bg-pink-100 text-pink-700", "bg-cyan-100 text-cyan-700", "bg-indigo-100 text-indigo-700",
];

export default function AdminVariations() {
  const qc = useQueryClient();
  const { toast } = useToast();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<VariationType | null>(null);
  const [deleting, setDeleting] = useState<VariationType | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [valueInput, setValueInput] = useState("");
  const valueRef = useRef<HTMLInputElement>(null);

  const { data: variations = [], isLoading } = useQuery<VariationType[]>({
    queryKey: ["admin-variations"],
    queryFn: () => apiFetch("/variation-types"),
  });

  const upsert = useMutation({
    mutationFn: (data: FormState) => {
      const payload = { name: data.name, values: data.values, sort_order: Number(data.sort_order) };
      return editing
        ? apiFetch(`/variation-types/${editing.id}`, { method: "PATCH", body: JSON.stringify(payload) })
        : apiFetch("/variation-types", { method: "POST", body: JSON.stringify(payload) });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-variations"] });
      toast({ title: editing ? "Variation type updated" : "Variation type created" });
      closeDialog();
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const remove = useMutation({
    mutationFn: (id: number) => apiFetch(`/variation-types/${id}`, { method: "DELETE" }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-variations"] }); toast({ title: "Deleted" }); setDeleting(null); },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  function openNew() { setEditing(null); setForm(EMPTY); setValueInput(""); setDialogOpen(true); }
  function openEdit(v: VariationType) {
    setEditing(v);
    setForm({ name: v.name, values: [...v.values], sort_order: String(v.sort_order) });
    setValueInput("");
    setDialogOpen(true);
  }
  function closeDialog() { setDialogOpen(false); setEditing(null); setForm(EMPTY); setValueInput(""); }

  function addValue() {
    const val = valueInput.trim();
    if (!val || form.values.includes(val)) { setValueInput(""); return; }
    setForm((f) => ({ ...f, values: [...f.values, val] }));
    setValueInput("");
    valueRef.current?.focus();
  }

  function removeValue(v: string) {
    setForm((f) => ({ ...f, values: f.values.filter((x) => x !== v) }));
  }

  const totalValues = variations.reduce((s, v) => s + v.values.length, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Product Variations</h1>
          <p className="text-sm text-gray-400 mt-0.5">{variations.length} variation types · {totalValues} total values</p>
        </div>
        <Button onClick={openNew} className="bg-orange-500 hover:bg-orange-600 gap-2">
          <Plus className="w-4 h-4" /> New Variation Type
        </Button>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm flex items-center gap-3">
          <div className="p-2.5 bg-violet-50 rounded-xl"><Layers className="w-5 h-5 text-violet-500" /></div>
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wide font-medium">Variation Types</p>
            <p className="text-2xl font-bold text-gray-800">{variations.length}</p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm flex items-center gap-3">
          <div className="p-2.5 bg-blue-50 rounded-xl"><Tag className="w-5 h-5 text-blue-500" /></div>
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wide font-medium">Total Option Values</p>
            <p className="text-2xl font-bold text-gray-800">{totalValues}</p>
          </div>
        </div>
      </div>

      {/* Variation type cards */}
      {isLoading ? (
        <div className="grid grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => <div key={i} className="h-40 bg-gray-100 animate-pulse rounded-xl" />)}
        </div>
      ) : variations.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-16 text-center">
          <Layers className="w-10 h-10 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400 font-medium mb-4">No variation types yet</p>
          <Button onClick={openNew} className="bg-orange-500 hover:bg-orange-600 gap-2">
            <Plus className="w-4 h-4" /> Create First Variation Type
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {variations.map((v, idx) => {
            const baseCls = PALETTE[idx % PALETTE.length];
            return (
              <div key={v.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 group">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-1 rounded-lg text-sm font-bold ${baseCls}`}>{v.name}</span>
                    <span className="text-xs text-gray-400">{v.values.length} values</span>
                  </div>
                  <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openEdit(v)} className="p-1.5 rounded-md text-gray-400 hover:text-orange-500 hover:bg-orange-50 transition-colors">
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => setDeleting(v)} className="p-1.5 rounded-md text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {v.values.map((val) => (
                    <span key={val} className="px-2.5 py-1 bg-gray-50 border border-gray-100 text-gray-700 text-xs rounded-lg font-medium">
                      {val}
                    </span>
                  ))}
                  {v.values.length === 0 && <p className="text-xs text-gray-300 italic">No values defined</p>}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Dialog */}
      <Dialog open={dialogOpen} onOpenChange={(o) => { if (!o) closeDialog(); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? `Edit "${editing.name}"` : "New Variation Type"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-1">
            <div className="space-y-1.5">
              <Label>Type Name <span className="text-red-400">*</span></Label>
              <Input
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="e.g. Size, Color, Material"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Values</Label>
              <div className="flex gap-2">
                <Input
                  ref={valueRef}
                  value={valueInput}
                  onChange={(e) => setValueInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addValue(); } }}
                  placeholder="Type a value and press Enter"
                  className="flex-1"
                />
                <Button type="button" variant="outline" onClick={addValue} className="shrink-0">Add</Button>
              </div>
              {form.values.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2 p-3 bg-gray-50 rounded-lg border border-gray-100 min-h-10">
                  {form.values.map((val) => (
                    <span key={val} className="inline-flex items-center gap-1 px-2.5 py-1 bg-white border border-gray-200 text-gray-700 text-xs rounded-lg font-medium">
                      {val}
                      <button onClick={() => removeValue(val)} className="text-gray-400 hover:text-red-500 transition-colors">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
              <p className="text-xs text-gray-400">Press Enter or click Add to add each value separately</p>
            </div>
            <div className="space-y-1.5">
              <Label>Sort Order</Label>
              <Input
                type="number"
                value={form.sort_order}
                onChange={(e) => setForm((f) => ({ ...f, sort_order: e.target.value }))}
              />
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
            <AlertDialogDescription>
              This will remove the variation type and all its values. Existing product variants won't be affected.
            </AlertDialogDescription>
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
