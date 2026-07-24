import { useState, useMemo, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Search, Save, Globe, Loader2, ChevronRight, X } from "lucide-react";
import { T } from "@/lib/i18n-data";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
const LANGS = [
  { code: "ar", label: "Arabic (عربي)" },
  { code: "id", label: "Indonesian (Bahasa)" },
  { code: "zh", label: "Chinese (中文)" },
  { code: "ur", label: "Urdu (اردو)" },
] as const;

type LangCode = "ar" | "id" | "zh" | "ur";

/* ─── UI Strings Tab ──────────────────────────────────────────── */
function UiStringsTab() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  // Local edits: { "ar:key": "value" }
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  // Load existing DB overrides
  const { data: dbOverrides = {} } = useQuery<Record<string, Record<string, string>>>({
    queryKey: ["admin-ui-translations"],
    queryFn: async () => {
      const token = localStorage.getItem("token");
      const r = await fetch(`${BASE}/api/admin/ui-translations`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!r.ok) return {};
      return r.json();
    },
  });

  // All en keys
  const allKeys = useMemo(() => Object.keys(T.en), []);
  const filtered = useMemo(() => {
    if (!search.trim()) return allKeys;
    const q = search.toLowerCase();
    return allKeys.filter((k) => k.toLowerCase().includes(q) || T.en[k]?.toLowerCase().includes(q));
  }, [allKeys, search]);

  function getVal(lang: LangCode, key: string): string {
    const editKey = `${lang}:${key}`;
    if (edits[editKey] !== undefined) return edits[editKey];
    if (dbOverrides[lang]?.[key] !== undefined) return dbOverrides[lang][key];
    return T[lang]?.[key] ?? "";
  }

  function handleChange(lang: LangCode, key: string, value: string) {
    setEdits((prev) => ({ ...prev, [`${lang}:${key}`]: value }));
  }

  async function handleSaveAll() {
    if (Object.keys(edits).length === 0) {
      toast({ title: "No changes to save" });
      return;
    }
    // Skip blank values — blank means "use built-in translation", so don't store empty overrides
    const nonBlankEdits = Object.fromEntries(
      Object.entries(edits).filter(([, v]) => v.trim() !== "")
    );
    if (Object.keys(nonBlankEdits).length === 0) {
      setEdits({});
      toast({ title: "No non-blank changes to save" });
      return;
    }
    setSaving(true);
    try {
      const token = localStorage.getItem("token");
      const r = await fetch(`${BASE}/api/admin/ui-translations`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(nonBlankEdits),
      });
      if (!r.ok) throw new Error("Failed to save");
      qc.invalidateQueries({ queryKey: ["admin-ui-translations"] });
      setEdits({});
      toast({ title: "Translations saved" });
    } catch (err: any) {
      toast({ title: "Save failed", description: err.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  }

  const changedCount = Object.keys(edits).length;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-52">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search keys or English values…"
            className="pl-9"
          />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <Button onClick={handleSaveAll} disabled={saving || changedCount === 0} className="bg-orange-500 hover:bg-orange-600 gap-2">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save All Changes {changedCount > 0 && <Badge className="bg-white text-orange-600 ml-1">{changedCount}</Badge>}
        </Button>
      </div>

      <p className="text-xs text-gray-500">{filtered.length} keys shown — leave a field blank to use the built-in translation.</p>

      <div className="rounded-xl border border-gray-200 overflow-hidden">
        {/* Header */}
        <div className="grid bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-600 uppercase tracking-wide"
          style={{ gridTemplateColumns: "220px 1fr 1fr 1fr 1fr" }}>
          <div className="px-3 py-2">Key</div>
          <div className="px-3 py-2">English</div>
          {LANGS.map((l) => (
            <div key={l.code} className="px-3 py-2">{l.label.split(" ")[0]}</div>
          ))}
        </div>

        {/* Rows */}
        <div className="divide-y divide-gray-100 max-h-[60vh] overflow-y-auto">
          {filtered.slice(0, 200).map((key) => (
            <div key={key} className="grid items-start hover:bg-orange-50/30 transition-colors"
              style={{ gridTemplateColumns: "220px 1fr 1fr 1fr 1fr" }}>
              <div className="px-3 py-2 text-xs font-mono text-gray-500 break-all leading-relaxed">{key}</div>
              <div className="px-3 py-2 text-sm text-gray-700 break-words leading-relaxed">{T.en[key]}</div>
              {LANGS.map((l) => (
                <div key={l.code} className="px-2 py-1.5">
                  <Input
                    value={getVal(l.code, key)}
                    onChange={(e) => handleChange(l.code, key, e.target.value)}
                    className="text-xs h-8 font-medium"
                    dir={l.code === "ar" || l.code === "ur" ? "rtl" : "ltr"}
                  />
                </div>
              ))}
            </div>
          ))}
          {filtered.length > 200 && (
            <div className="px-4 py-3 text-xs text-gray-400 text-center">
              Showing 200 of {filtered.length} keys. Refine your search to see more.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── Content: Products ───────────────────────────────────────── */
function ProductsContentTab() {
  const { toast } = useToast();
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [langForms, setLangForms] = useState<Record<LangCode, { name: string; description: string }>>({
    ar: { name: "", description: "" },
    id: { name: "", description: "" },
    zh: { name: "", description: "" },
    ur: { name: "", description: "" },
  });
  const [saving, setSaving] = useState<LangCode | null>(null);

  const { data: products = [] } = useQuery<any[]>({
    queryKey: ["admin-all-products"],
    queryFn: async () => {
      const token = localStorage.getItem("token");
      const r = await fetch(`${BASE}/api/products?limit=200`, { headers: { Authorization: `Bearer ${token}` } });
      const d = await r.json();
      return Array.isArray(d.products) ? d.products : Array.isArray(d) ? d : [];
    },
  });

  const { data: productDetail } = useQuery<any>({
    queryKey: ["admin-product-detail", selectedId],
    enabled: selectedId !== null,
    queryFn: async () => {
      const r = await fetch(`${BASE}/api/products/${selectedId}`);
      return r.json();
    },
  });

  // When product loads, pre-fill existing translations
  useEffect(() => {
    if (!productDetail) return;
    const t = productDetail.translations ?? {};
    setLangForms({
      ar: { name: t.ar?.name ?? "", description: t.ar?.description ?? "" },
      id: { name: t.id?.name ?? "", description: t.id?.description ?? "" },
      zh: { name: t.zh?.name ?? "", description: t.zh?.description ?? "" },
      ur: { name: t.ur?.name ?? "", description: t.ur?.description ?? "" },
    });
  }, [productDetail?.id]);

  async function handleSave(lang: LangCode) {
    if (!selectedId) return;
    // Strip blank fields — blank means "use source fallback", don't store empty overrides
    const filtered = Object.fromEntries(
      Object.entries(langForms[lang]).filter(([, v]) => (v as string).trim() !== "")
    );
    setSaving(lang);
    try {
      const token = localStorage.getItem("token");
      const r = await fetch(`${BASE}/api/admin/products/${selectedId}/translations`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ lang, ...filtered }),
      });
      if (!r.ok) throw new Error("Save failed");
      toast({ title: `${lang.toUpperCase()} translation saved` });
    } catch (err: any) {
      toast({ title: "Save failed", description: err.message, variant: "destructive" });
    } finally {
      setSaving(null);
    }
  }

  return (
    <div className="flex gap-4 min-h-[500px]">
      {/* List */}
      <div className="w-64 shrink-0 border border-gray-200 rounded-xl overflow-hidden">
        <div className="bg-gray-50 px-3 py-2 text-xs font-semibold text-gray-600 uppercase tracking-wide border-b">Products</div>
        <div className="overflow-y-auto max-h-[500px] divide-y divide-gray-100">
          {products.map((p: any) => (
            <button key={p.id} onClick={() => setSelectedId(p.id)}
              className={`w-full text-left px-3 py-2.5 text-sm flex items-center justify-between gap-2 transition-colors ${selectedId === p.id ? "bg-orange-50 text-orange-700 font-medium" : "hover:bg-gray-50 text-gray-700"}`}>
              <span className="truncate">{p.name ?? p.title}</span>
              <ChevronRight className="w-3.5 h-3.5 shrink-0 text-gray-400" />
            </button>
          ))}
          {products.length === 0 && <p className="px-3 py-4 text-xs text-gray-400">No products found.</p>}
        </div>
      </div>

      {/* Form */}
      {selectedId ? (
        <div className="flex-1 space-y-4">
          <h3 className="font-semibold text-gray-800">{productDetail?.name ?? productDetail?.title ?? `Product #${selectedId}`}</h3>
          <div className="space-y-6">
            {LANGS.map((l) => (
              <div key={l.code} className="border border-gray-200 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-sm text-gray-700">{l.label}</p>
                  <Button size="sm" onClick={() => handleSave(l.code)} disabled={saving === l.code}
                    className="bg-orange-500 hover:bg-orange-600 gap-1.5 h-7 text-xs">
                    {saving === l.code ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />} Save
                  </Button>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Name</label>
                  <Input value={langForms[l.code].name} dir={l.code === "ar" || l.code === "ur" ? "rtl" : "ltr"}
                    onChange={(e) => setLangForms((f) => ({ ...f, [l.code]: { ...f[l.code], name: e.target.value } }))} />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Description</label>
                  <Textarea value={langForms[l.code].description} rows={3} dir={l.code === "ar" || l.code === "ur" ? "rtl" : "ltr"}
                    onChange={(e) => setLangForms((f) => ({ ...f, [l.code]: { ...f[l.code], description: e.target.value } }))} />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">
          <div className="text-center">
            <Globe className="w-10 h-10 mx-auto mb-3 text-gray-300" />
            <p>Select a product to add translations</p>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Content: Categories ─────────────────────────────────────── */
function CategoriesContentTab() {
  const { toast } = useToast();
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [langForms, setLangForms] = useState<Record<LangCode, { name: string; description: string }>>({
    ar: { name: "", description: "" },
    id: { name: "", description: "" },
    zh: { name: "", description: "" },
    ur: { name: "", description: "" },
  });
  const [saving, setSaving] = useState<LangCode | null>(null);

  const { data: categories = [] } = useQuery<any[]>({
    queryKey: ["admin-categories-trans"],
    queryFn: async () => {
      const r = await fetch(`${BASE}/api/categories`);
      return r.json();
    },
  });

  const selected = selectedId !== null ? categories.find((c: any) => c.id === selectedId) : null;

  useEffect(() => {
    if (!selected) return;
    const t = (selected as any).translations ?? {};
    setLangForms({
      ar: { name: t.ar?.name ?? "", description: t.ar?.description ?? "" },
      id: { name: t.id?.name ?? "", description: t.id?.description ?? "" },
      zh: { name: t.zh?.name ?? "", description: t.zh?.description ?? "" },
      ur: { name: t.ur?.name ?? "", description: t.ur?.description ?? "" },
    });
  }, [selectedId, categories.length]);

  async function handleSave(lang: LangCode) {
    if (!selectedId) return;
    const filtered = Object.fromEntries(
      Object.entries(langForms[lang]).filter(([, v]) => (v as string).trim() !== "")
    );
    setSaving(lang);
    try {
      const token = localStorage.getItem("token");
      const r = await fetch(`${BASE}/api/admin/categories/${selectedId}/translations`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ lang, ...filtered }),
      });
      if (!r.ok) throw new Error("Save failed");
      toast({ title: `${lang.toUpperCase()} translation saved` });
    } catch (err: any) {
      toast({ title: "Save failed", description: err.message, variant: "destructive" });
    } finally {
      setSaving(null);
    }
  }

  return (
    <div className="flex gap-4 min-h-[500px]">
      <div className="w-64 shrink-0 border border-gray-200 rounded-xl overflow-hidden">
        <div className="bg-gray-50 px-3 py-2 text-xs font-semibold text-gray-600 uppercase tracking-wide border-b">Categories</div>
        <div className="overflow-y-auto max-h-[500px] divide-y divide-gray-100">
          {categories.map((c: any) => (
            <button key={c.id} onClick={() => setSelectedId(c.id)}
              className={`w-full text-left px-3 py-2.5 text-sm flex items-center justify-between gap-2 transition-colors ${selectedId === c.id ? "bg-orange-50 text-orange-700 font-medium" : "hover:bg-gray-50 text-gray-700"}`}>
              <span className="truncate">{c.name}</span>
              <ChevronRight className="w-3.5 h-3.5 shrink-0 text-gray-400" />
            </button>
          ))}
          {categories.length === 0 && <p className="px-3 py-4 text-xs text-gray-400">No categories found.</p>}
        </div>
      </div>

      {selectedId ? (
        <div className="flex-1 space-y-4">
          <h3 className="font-semibold text-gray-800">{selected?.name ?? `Category #${selectedId}`}</h3>
          <div className="space-y-6">
            {LANGS.map((l) => (
              <div key={l.code} className="border border-gray-200 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-sm text-gray-700">{l.label}</p>
                  <Button size="sm" onClick={() => handleSave(l.code)} disabled={saving === l.code}
                    className="bg-orange-500 hover:bg-orange-600 gap-1.5 h-7 text-xs">
                    {saving === l.code ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />} Save
                  </Button>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Name</label>
                  <Input value={langForms[l.code].name} dir={l.code === "ar" || l.code === "ur" ? "rtl" : "ltr"}
                    onChange={(e) => setLangForms((f) => ({ ...f, [l.code]: { ...f[l.code], name: e.target.value } }))} />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Description</label>
                  <Textarea value={langForms[l.code].description} rows={2} dir={l.code === "ar" || l.code === "ur" ? "rtl" : "ltr"}
                    onChange={(e) => setLangForms((f) => ({ ...f, [l.code]: { ...f[l.code], description: e.target.value } }))} />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">
          <div className="text-center">
            <Globe className="w-10 h-10 mx-auto mb-3 text-gray-300" />
            <p>Select a category to add translations</p>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Content: Blog Posts ─────────────────────────────────────── */
function BlogContentTab() {
  const { toast } = useToast();
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [langForms, setLangForms] = useState<Record<LangCode, { title: string; excerpt: string; content: string }>>({
    ar: { title: "", excerpt: "", content: "" },
    id: { title: "", excerpt: "", content: "" },
    zh: { title: "", excerpt: "", content: "" },
    ur: { title: "", excerpt: "", content: "" },
  });
  const [saving, setSaving] = useState<LangCode | null>(null);

  const { data } = useQuery<{ posts: any[] }>({
    queryKey: ["admin-blog-trans"],
    queryFn: async () => {
      const token = localStorage.getItem("token");
      const r = await fetch(`${BASE}/api/admin/blog`, { headers: { Authorization: `Bearer ${token}` } });
      return r.json();
    },
  });
  const posts = data?.posts ?? (Array.isArray(data) ? data : []) as any[];

  const selected = selectedId !== null ? posts.find((p: any) => p.id === selectedId) : null;

  useEffect(() => {
    if (!selected) return;
    const t = (selected as any).translations ?? {};
    setLangForms({
      ar: { title: t.ar?.title ?? "", excerpt: t.ar?.excerpt ?? "", content: t.ar?.content ?? "" },
      id: { title: t.id?.title ?? "", excerpt: t.id?.excerpt ?? "", content: t.id?.content ?? "" },
      zh: { title: t.zh?.title ?? "", excerpt: t.zh?.excerpt ?? "", content: t.zh?.content ?? "" },
      ur: { title: t.ur?.title ?? "", excerpt: t.ur?.excerpt ?? "", content: t.ur?.content ?? "" },
    });
  }, [selectedId, posts.length]);

  async function handleSave(lang: LangCode) {
    if (!selectedId) return;
    const filtered = Object.fromEntries(
      Object.entries(langForms[lang]).filter(([, v]) => (v as string).trim() !== "")
    );
    setSaving(lang);
    try {
      const token = localStorage.getItem("token");
      const r = await fetch(`${BASE}/api/admin/blog/${selectedId}/translations`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ lang, ...filtered }),
      });
      if (!r.ok) throw new Error("Save failed");
      toast({ title: `${lang.toUpperCase()} translation saved` });
    } catch (err: any) {
      toast({ title: "Save failed", description: err.message, variant: "destructive" });
    } finally {
      setSaving(null);
    }
  }

  return (
    <div className="flex gap-4 min-h-[500px]">
      <div className="w-64 shrink-0 border border-gray-200 rounded-xl overflow-hidden">
        <div className="bg-gray-50 px-3 py-2 text-xs font-semibold text-gray-600 uppercase tracking-wide border-b">Blog Posts</div>
        <div className="overflow-y-auto max-h-[500px] divide-y divide-gray-100">
          {posts.map((p: any) => (
            <button key={p.id} onClick={() => setSelectedId(p.id)}
              className={`w-full text-left px-3 py-2.5 text-sm flex items-center justify-between gap-2 transition-colors ${selectedId === p.id ? "bg-orange-50 text-orange-700 font-medium" : "hover:bg-gray-50 text-gray-700"}`}>
              <span className="truncate">{p.title}</span>
              <ChevronRight className="w-3.5 h-3.5 shrink-0 text-gray-400" />
            </button>
          ))}
          {posts.length === 0 && <p className="px-3 py-4 text-xs text-gray-400">No posts found.</p>}
        </div>
      </div>

      {selectedId ? (
        <div className="flex-1 space-y-4">
          <h3 className="font-semibold text-gray-800">{selected?.title ?? `Post #${selectedId}`}</h3>
          <div className="space-y-6">
            {LANGS.map((l) => (
              <div key={l.code} className="border border-gray-200 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-sm text-gray-700">{l.label}</p>
                  <Button size="sm" onClick={() => handleSave(l.code)} disabled={saving === l.code}
                    className="bg-orange-500 hover:bg-orange-600 gap-1.5 h-7 text-xs">
                    {saving === l.code ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />} Save
                  </Button>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Title</label>
                  <Input value={langForms[l.code].title} dir={l.code === "ar" || l.code === "ur" ? "rtl" : "ltr"}
                    onChange={(e) => setLangForms((f) => ({ ...f, [l.code]: { ...f[l.code], title: e.target.value } }))} />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Excerpt</label>
                  <Textarea value={langForms[l.code].excerpt} rows={2} dir={l.code === "ar" || l.code === "ur" ? "rtl" : "ltr"}
                    onChange={(e) => setLangForms((f) => ({ ...f, [l.code]: { ...f[l.code], excerpt: e.target.value } }))} />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Content (HTML/Markdown)</label>
                  <Textarea value={langForms[l.code].content} rows={6} dir={l.code === "ar" || l.code === "ur" ? "rtl" : "ltr"}
                    onChange={(e) => setLangForms((f) => ({ ...f, [l.code]: { ...f[l.code], content: e.target.value } }))} />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">
          <div className="text-center">
            <Globe className="w-10 h-10 mx-auto mb-3 text-gray-300" />
            <p>Select a blog post to add translations</p>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Main Page ───────────────────────────────────────────────── */
export default function AdminTranslations() {
  return (
    <div className="p-6 space-y-6 max-w-[1400px]">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center">
          <Globe className="w-5 h-5 text-orange-500" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Translations</h1>
          <p className="text-sm text-gray-500">Manage UI strings and dynamic content in Arabic, Indonesian, Chinese, and Urdu</p>
        </div>
      </div>

      <Tabs defaultValue="ui">
        <TabsList className="bg-gray-100">
          <TabsTrigger value="ui">UI Strings</TabsTrigger>
          <TabsTrigger value="content">Dynamic Content</TabsTrigger>
        </TabsList>

        {/* UI Strings */}
        <TabsContent value="ui" className="mt-6">
          <UiStringsTab />
        </TabsContent>

        {/* Dynamic Content */}
        <TabsContent value="content" className="mt-6">
          <Tabs defaultValue="products">
            <TabsList className="bg-gray-100 mb-6">
              <TabsTrigger value="products">Products</TabsTrigger>
              <TabsTrigger value="categories">Categories</TabsTrigger>
              <TabsTrigger value="blog">Blog Posts</TabsTrigger>
            </TabsList>
            <TabsContent value="products"><ProductsContentTab /></TabsContent>
            <TabsContent value="categories"><CategoriesContentTab /></TabsContent>
            <TabsContent value="blog"><BlogContentTab /></TabsContent>
          </Tabs>
        </TabsContent>
      </Tabs>
    </div>
  );
}
