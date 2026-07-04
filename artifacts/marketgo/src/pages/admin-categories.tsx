import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import {
  LayoutGrid, Plus, Pencil, Trash2, FolderTree, Package, ImageIcon, ChevronDown, ChevronRight,
} from "lucide-react";

const TOKEN = () => localStorage.getItem("token");
async function apiFetch(path: string, opts: RequestInit = {}) {
  const r = await fetch(`/api${path}`, {
    ...opts,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${TOKEN()}`, ...(opts.headers ?? {}) },
  });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

type Category = {
  id: number; name: string; slug: string; description: string | null;
  image_url: string | null; parent_id: number | null; product_count: number;
};

type FormState = { name: string; description: string; image_url: string; parent_id: string };
const EMPTY_FORM: FormState = { name: "", description: "", image_url: "", parent_id: "" };

const UNIT_TYPE_COLORS: Record<string, string> = {
  general:   "bg-gray-100 text-gray-600",
  weight:    "bg-amber-100 text-amber-700",
  volume:    "bg-blue-100 text-blue-700",
  dimension: "bg-purple-100 text-purple-700",
  quantity:  "bg-emerald-100 text-emerald-700",
};

export default function AdminCategories() {
  const qc = useQueryClient();
  const { toast } = useToast();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [expanded, setExpanded] = useState<Set<number>>(new Set());

  const { data: categories = [], isLoading } = useQuery<Category[]>({
    queryKey: ["admin-categories"],
    queryFn: () => apiFetch("/categories"),
  });

  const upsert = useMutation({
    mutationFn: (data: FormState) => {
      const payload = {
        name: data.name,
        description: data.description || null,
        imageUrl: data.image_url || null,
        parentId: data.parent_id ? Number(data.parent_id) : null,
      };
      return editing
        ? apiFetch(`/categories/${editing.id}`, { method: "PATCH", body: JSON.stringify(payload) })
        : apiFetch("/categories", { method: "POST", body: JSON.stringify(payload) });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-categories"] });
      toast({ title: editing ? "Category updated" : "Category created" });
      setDialogOpen(false);
      setEditing(null);
      setForm(EMPTY_FORM);
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const remove = useMutation({
    mutationFn: (id: number) => apiFetch(`/categories/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-categories"] });
      toast({ title: "Category deleted" });
      setDeleting(null);
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  function openNew(parentId?: number) {
    setEditing(null);
    setForm({ ...EMPTY_FORM, parent_id: parentId ? String(parentId) : "" });
    setDialogOpen(true);
  }

  function openEdit(cat: Category) {
    setEditing(cat);
    setForm({
      name: cat.name,
      description: cat.description ?? "",
      image_url: cat.image_url ?? "",
      parent_id: cat.parent_id ? String(cat.parent_id) : "",
    });
    setDialogOpen(true);
  }

  function toggleExpand(id: number) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }

  const roots = categories.filter((c) => !c.parent_id);
  const childrenOf = (id: number) => categories.filter((c) => c.parent_id === id);

  const totalProducts = categories.reduce((s, c) => s + (c.product_count ?? 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Categories</h1>
          <p className="text-sm text-gray-400 mt-0.5">{categories.length} categories · {totalProducts} products</p>
        </div>
        <Button onClick={() => openNew()} className="bg-orange-500 hover:bg-orange-600 gap-2">
          <Plus className="w-4 h-4" /> New Category
        </Button>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Total Categories", value: categories.length,              icon: LayoutGrid,  bg: "bg-blue-50",    ic: "text-blue-500"    },
          { label: "Top-level",        value: roots.length,                   icon: FolderTree,  bg: "bg-purple-50",  ic: "text-purple-500"  },
          { label: "Total Products",   value: totalProducts,                  icon: Package,     bg: "bg-emerald-50", ic: "text-emerald-500" },
        ].map(({ label, value, icon: Icon, bg, ic }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm flex items-center gap-3">
            <div className={`p-2.5 ${bg} rounded-xl`}><Icon className={`w-5 h-5 ${ic}`} /></div>
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wide font-medium">{label}</p>
              <p className="text-2xl font-bold text-gray-800">{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Categories tree */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-gray-400">Loading…</div>
        ) : categories.length === 0 ? (
          <div className="p-16 text-center">
            <LayoutGrid className="w-10 h-10 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-400 font-medium">No categories yet</p>
            <Button className="mt-4 bg-orange-500 hover:bg-orange-600 gap-2" onClick={() => openNew()}>
              <Plus className="w-4 h-4" /> Create First Category
            </Button>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {["Category", "Slug", "Products", "Parent", "Actions"].map((h) => (
                  <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {roots.map((cat) => {
                const children = childrenOf(cat.id);
                const isExpanded = expanded.has(cat.id);
                return (
                  <>
                    <tr key={cat.id} className="hover:bg-gray-50 transition-colors group">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          {children.length > 0 ? (
                            <button onClick={() => toggleExpand(cat.id)} className="text-gray-400 hover:text-gray-600">
                              {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                            </button>
                          ) : (
                            <div className="w-4" />
                          )}
                          {cat.image_url ? (
                            <img src={cat.image_url} alt={cat.name} className="w-9 h-9 rounded-lg object-cover border border-gray-100" />
                          ) : (
                            <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center">
                              <ImageIcon className="w-4 h-4 text-gray-300" />
                            </div>
                          )}
                          <div>
                            <p className="font-semibold text-gray-800">{cat.name}</p>
                            {cat.description && <p className="text-xs text-gray-400 truncate max-w-xs">{cat.description}</p>}
                          </div>
                          {children.length > 0 && (
                            <Badge variant="outline" className="text-xs ml-1">{children.length} sub</Badge>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-gray-400">/{cat.slug}</td>
                      <td className="px-5 py-3.5">
                        <span className="bg-emerald-50 text-emerald-700 text-xs font-semibold px-2 py-0.5 rounded-full">{cat.product_count}</span>
                      </td>
                      <td className="px-5 py-3.5 text-gray-400 text-xs">—</td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => openNew(cat.id)}
                            className="p-1.5 rounded-md text-gray-400 hover:text-blue-500 hover:bg-blue-50 transition-colors"
                            title="Add sub-category"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => openEdit(cat)}
                            className="p-1.5 rounded-md text-gray-400 hover:text-orange-500 hover:bg-orange-50 transition-colors"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDeleting(cat)}
                            className="p-1.5 rounded-md text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>

                    {/* Sub-categories */}
                    {isExpanded && children.map((child) => (
                      <tr key={child.id} className="hover:bg-gray-50 transition-colors group bg-gray-50/50">
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3 ml-8">
                            <div className="w-4 h-4 border-l-2 border-b-2 border-gray-200 rounded-bl" />
                            {child.image_url ? (
                              <img src={child.image_url} alt={child.name} className="w-7 h-7 rounded-md object-cover border border-gray-100" />
                            ) : (
                              <div className="w-7 h-7 rounded-md bg-gray-100 flex items-center justify-center">
                                <ImageIcon className="w-3.5 h-3.5 text-gray-300" />
                              </div>
                            )}
                            <p className="font-medium text-gray-700 text-sm">{child.name}</p>
                          </div>
                        </td>
                        <td className="px-5 py-3 font-mono text-xs text-gray-400">/{child.slug}</td>
                        <td className="px-5 py-3">
                          <span className="bg-emerald-50 text-emerald-700 text-xs font-semibold px-2 py-0.5 rounded-full">{child.product_count}</span>
                        </td>
                        <td className="px-5 py-3 text-xs text-gray-500">{cat.name}</td>
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => openEdit(child)} className="p-1.5 rounded-md text-gray-400 hover:text-orange-500 hover:bg-orange-50 transition-colors">
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => setDeleting(child)} className="p-1.5 rounded-md text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Dialog */}
      <Dialog open={dialogOpen} onOpenChange={(o) => { if (!o) { setDialogOpen(false); setEditing(null); setForm(EMPTY_FORM); } }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Category" : "New Category"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-1">
            <div className="space-y-1.5">
              <Label>Name <span className="text-red-400">*</span></Label>
              <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="e.g. Electronics" />
            </div>
            <div className="space-y-1.5">
              <Label>Description</Label>
              <Textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder="Optional description" rows={2} />
            </div>
            <div className="space-y-1.5">
              <Label>Image URL</Label>
              <Input value={form.image_url} onChange={(e) => setForm((f) => ({ ...f, image_url: e.target.value }))} placeholder="https://…" />
              {form.image_url && <img src={form.image_url} alt="" className="w-full h-28 object-cover rounded-lg border border-gray-100 mt-2" onError={(e) => (e.currentTarget.style.display = "none")} />}
            </div>
            <div className="space-y-1.5">
              <Label>Parent Category</Label>
              <select
                value={form.parent_id}
                onChange={(e) => setForm((f) => ({ ...f, parent_id: e.target.value }))}
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-300 bg-white"
              >
                <option value="">— None (top-level) —</option>
                {categories
                  .filter((c) => !c.parent_id && c.id !== editing?.id)
                  .map((c) => <option key={c.id} value={c.id}>{c.name}</option>)
                }
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setDialogOpen(false); setEditing(null); setForm(EMPTY_FORM); }}>Cancel</Button>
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
              Products in this category will lose their category assignment. Sub-categories will become top-level.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              onClick={() => deleting && remove.mutate(deleting.id)}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
