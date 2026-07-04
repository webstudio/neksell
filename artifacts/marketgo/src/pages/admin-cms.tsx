import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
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
  FileText, Plus, Pencil, Trash2, Eye, EyeOff, Globe, Layout, Menu as MenuIcon,
  Bold, Italic, List, ListOrdered, Heading2, Heading3, Undo, Redo, Minus,
  BookOpen, Search, Tag, ImageIcon, ExternalLink,
} from "lucide-react";

const TOKEN = () => localStorage.getItem("token");
const API = (path: string) => `/api${path}`;

async function apiFetch(path: string, opts: RequestInit = {}) {
  const r = await fetch(API(path), {
    ...opts,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${TOKEN()}`, ...(opts.headers ?? {}) },
  });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

type CmsPage = {
  id: number; slug: string; title: string; content: string | null;
  meta_title: string | null; meta_url: string | null; meta_description: string | null;
  location: string; is_published: boolean; sort_order: number;
  created_at: string; updated_at: string;
};

type BlogPost = {
  id: number; slug: string; title: string; excerpt: string | null;
  content: string | null; cover_image: string | null; author_name: string | null;
  status: string; seo_title: string | null; seo_description: string | null;
  seo_keywords: string | null; published_at: string | null;
  created_at: string; updated_at: string;
};

const LOCATION_LABELS: Record<string, { label: string; icon: React.ElementType; color: string }> = {
  header: { label: "Header", icon: Layout, color: "bg-blue-100 text-blue-700" },
  footer: { label: "Footer", icon: MenuIcon, color: "bg-purple-100 text-purple-700" },
  none:   { label: "Custom URL", icon: Globe, color: "bg-gray-100 text-gray-600" },
};

/* ── Tiptap Toolbar ─────────────────────────────────────────── */
function EditorToolbar({ editor }: { editor: ReturnType<typeof useEditor> }) {
  if (!editor) return null;
  const btn = (active: boolean, onClick: () => void, Icon: React.ElementType, label: string) => (
    <button
      key={label}
      type="button"
      title={label}
      onClick={onClick}
      className={`p-1.5 rounded transition-colors ${active ? "bg-orange-100 text-orange-600" : "text-gray-600 hover:bg-gray-100"}`}
    >
      <Icon className="w-4 h-4" />
    </button>
  );
  return (
    <div className="flex flex-wrap items-center gap-0.5 border border-gray-200 rounded-t-lg bg-gray-50 px-2 py-1.5">
      {btn(editor.isActive("bold"), () => editor.chain().focus().toggleBold().run(), Bold, "Bold")}
      {btn(editor.isActive("italic"), () => editor.chain().focus().toggleItalic().run(), Italic, "Italic")}
      <div className="w-px h-5 bg-gray-200 mx-1" />
      {btn(editor.isActive("heading", { level: 2 }), () => editor.chain().focus().toggleHeading({ level: 2 }).run(), Heading2, "Heading 2")}
      {btn(editor.isActive("heading", { level: 3 }), () => editor.chain().focus().toggleHeading({ level: 3 }).run(), Heading3, "Heading 3")}
      <div className="w-px h-5 bg-gray-200 mx-1" />
      {btn(editor.isActive("bulletList"), () => editor.chain().focus().toggleBulletList().run(), List, "Bullet list")}
      {btn(editor.isActive("orderedList"), () => editor.chain().focus().toggleOrderedList().run(), ListOrdered, "Numbered list")}
      {btn(editor.isActive("horizontalRule"), () => editor.chain().focus().setHorizontalRule().run(), Minus, "Divider")}
      <div className="w-px h-5 bg-gray-200 mx-1" />
      {btn(false, () => editor.chain().focus().undo().run(), Undo, "Undo")}
      {btn(false, () => editor.chain().focus().redo().run(), Redo, "Redo")}
    </div>
  );
}

/* ── CMS Page Form Dialog ──────────────────────────────────── */
const BLANK_PAGE = (): Partial<CmsPage> => ({
  slug: "", title: "", content: "", meta_title: "", meta_url: "", meta_description: "",
  location: "none", is_published: false, sort_order: 0,
});

function PageDialog({ open, onClose, page }: { open: boolean; onClose: () => void; page: Partial<CmsPage> | null }) {
  const [form, setForm] = useState<Partial<CmsPage>>(BLANK_PAGE());
  const { toast } = useToast();
  const qc = useQueryClient();

  const editor = useEditor({
    extensions: [StarterKit],
    content: form.content ?? "",
    onUpdate({ editor }) { setForm((f) => ({ ...f, content: editor.getHTML() })); },
  });

  useEffect(() => {
    if (!open) return;
    const val = page ?? BLANK_PAGE();
    setForm(val);
    editor?.commands.setContent(val.content ?? "");
  }, [open, page]);

  const set = (k: keyof CmsPage, v: unknown) => setForm((f) => ({ ...f, [k]: v }));
  const autoSlug = (t: string) => t.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "").slice(0, 80);

  const save = useMutation({
    mutationFn: () => {
      const body = JSON.stringify({
        slug: form.slug, title: form.title, content: form.content,
        meta_title: form.meta_title, meta_url: form.meta_url,
        meta_description: form.meta_description, location: form.location,
        is_published: form.is_published, sort_order: form.sort_order,
      });
      return page?.id
        ? apiFetch(`/admin/cms-pages/${page.id}`, { method: "PUT", body })
        : apiFetch("/admin/cms-pages", { method: "POST", body });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["cms-pages"] });
      toast({ title: page?.id ? "Page updated" : "Page created" });
      onClose();
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{page?.id ? "Edit Page" : "New Page"}</DialogTitle></DialogHeader>
        <div className="space-y-6 py-2">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Page Title *</Label>
              <Input value={form.title ?? ""} onChange={(e) => { set("title", e.target.value); if (!page?.id) set("slug", autoSlug(e.target.value)); }} placeholder="About Us" />
            </div>
            <div className="space-y-1.5">
              <Label>Slug *</Label>
              <Input value={form.slug ?? ""} onChange={(e) => set("slug", e.target.value)} placeholder="about-us" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Page Content</Label>
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <EditorToolbar editor={editor} />
              <EditorContent editor={editor} className="min-h-[220px] max-h-[400px] overflow-y-auto prose prose-sm max-w-none p-4 focus:outline-none" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label>Show In</Label>
              <Select value={form.location ?? "none"} onValueChange={(v) => set("location", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="header">Header Navigation</SelectItem>
                  <SelectItem value="footer">Footer Navigation</SelectItem>
                  <SelectItem value="none">Custom URL Only</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Custom URL</Label>
              <Input value={form.meta_url ?? ""} onChange={(e) => set("meta_url", e.target.value)} placeholder="/about" />
            </div>
            <div className="space-y-1.5">
              <Label>Sort Order</Label>
              <Input type="number" value={form.sort_order ?? 0} onChange={(e) => set("sort_order", Number(e.target.value))} />
            </div>
          </div>
          <div className="rounded-lg border border-gray-200 p-4 space-y-4">
            <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2"><Globe className="w-4 h-4 text-orange-500" /> SEO Settings</h3>
            <div className="space-y-1.5">
              <Label>Meta Title</Label>
              <Input value={form.meta_title ?? ""} onChange={(e) => set("meta_title", e.target.value)} placeholder="Page title for search engines" />
            </div>
            <div className="space-y-1.5">
              <Label>Meta Description</Label>
              <Textarea rows={2} value={form.meta_description ?? ""} onChange={(e) => set("meta_description", e.target.value)} placeholder="Brief description shown in search results (150–160 chars)" />
              <p className="text-xs text-gray-400">{(form.meta_description ?? "").length} / 160</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Switch checked={form.is_published ?? false} onCheckedChange={(v) => set("is_published", v)} id="published" />
            <Label htmlFor="published" className="cursor-pointer">{form.is_published ? "Published — visible on site" : "Draft — not visible"}</Label>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={() => save.mutate()} disabled={save.isPending} className="bg-orange-500 hover:bg-orange-600">
            {save.isPending ? "Saving…" : (page?.id ? "Save Changes" : "Create Page")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ── Blog Post Form Dialog ─────────────────────────────────── */
const BLANK_POST = (): Partial<BlogPost> => ({
  slug: "", title: "", excerpt: "", content: "", cover_image: "",
  status: "draft", seo_title: "", seo_description: "", seo_keywords: "",
});

function BlogDialog({ open, onClose, post }: { open: boolean; onClose: () => void; post: Partial<BlogPost> | null }) {
  const [form, setForm] = useState<Partial<BlogPost>>(BLANK_POST());
  const [tab, setTab] = useState<"content" | "seo">("content");
  const { toast } = useToast();
  const qc = useQueryClient();

  const editor = useEditor({
    extensions: [StarterKit],
    content: form.content ?? "",
    onUpdate({ editor }) { setForm((f) => ({ ...f, content: editor.getHTML() })); },
  });

  useEffect(() => {
    if (!open) return;
    const val = post ?? BLANK_POST();
    setForm(val);
    setTab("content");
    editor?.commands.setContent(val.content ?? "");
  }, [open, post]);

  const set = (k: keyof BlogPost, v: unknown) => setForm((f) => ({ ...f, [k]: v }));
  const autoSlug = (t: string) => t.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "").slice(0, 100);

  const save = useMutation({
    mutationFn: () => {
      const body = JSON.stringify({
        slug: form.slug, title: form.title, excerpt: form.excerpt,
        content: form.content, cover_image: form.cover_image, status: form.status,
        seo_title: form.seo_title, seo_description: form.seo_description, seo_keywords: form.seo_keywords,
      });
      return post?.id
        ? apiFetch(`/admin/blog/${post.id}`, { method: "PUT", body })
        : apiFetch("/admin/blog", { method: "POST", body });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["blog-posts"] });
      toast({ title: post?.id ? "Post updated" : "Post created" });
      onClose();
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{post?.id ? "Edit Blog Post" : "New Blog Post"}</DialogTitle>
        </DialogHeader>

        {/* Inner tabs */}
        <div className="flex gap-1 border-b border-gray-100 mb-4">
          {(["content", "seo"] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-4 py-2 text-sm font-medium capitalize rounded-t transition-colors ${tab === t ? "bg-orange-50 text-orange-600 border-b-2 border-orange-500" : "text-gray-500 hover:text-gray-700"}`}>
              {t === "seo" ? "SEO Settings" : "Content"}
            </button>
          ))}
        </div>

        {tab === "content" && (
          <div className="space-y-5">
            {/* Title & slug */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Post Title *</Label>
                <Input value={form.title ?? ""} onChange={(e) => { set("title", e.target.value); if (!post?.id) set("slug", autoSlug(e.target.value)); }} placeholder="How to Find the Best Deals" />
              </div>
              <div className="space-y-1.5">
                <Label>Slug *</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">/blog/</span>
                  <Input className="pl-14" value={form.slug ?? ""} onChange={(e) => set("slug", e.target.value)} placeholder="how-to-find-best-deals" />
                </div>
              </div>
            </div>

            {/* Cover image */}
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1.5"><ImageIcon className="w-3.5 h-3.5" /> Cover Image URL</Label>
              <Input value={form.cover_image ?? ""} onChange={(e) => set("cover_image", e.target.value)} placeholder="https://example.com/image.jpg" />
              {form.cover_image && (
                <img src={form.cover_image} alt="cover preview" className="mt-2 h-32 w-full object-cover rounded-lg border border-gray-200" />
              )}
            </div>

            {/* Excerpt */}
            <div className="space-y-1.5">
              <Label>Excerpt <span className="text-gray-400 font-normal text-xs">(short summary shown on listing page)</span></Label>
              <Textarea rows={2} value={form.excerpt ?? ""} onChange={(e) => set("excerpt", e.target.value)} placeholder="A brief summary of the article…" />
              <p className="text-xs text-gray-400">{(form.excerpt ?? "").length} / 200</p>
            </div>

            {/* Rich-text content */}
            <div className="space-y-1.5">
              <Label>Article Content</Label>
              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <EditorToolbar editor={editor} />
                <EditorContent editor={editor} className="min-h-[280px] max-h-[500px] overflow-y-auto prose prose-sm max-w-none p-4 focus:outline-none" />
              </div>
            </div>

            {/* Status */}
            <div className="flex items-center gap-4">
              <div className="space-y-1.5 flex-1">
                <Label>Status</Label>
                <Select value={form.status ?? "draft"} onValueChange={(v) => set("status", v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft — not visible</SelectItem>
                    <SelectItem value="published">Published — live on /blog</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        )}

        {tab === "seo" && (
          <div className="space-y-5">
            <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 text-sm text-blue-700 flex items-start gap-2">
              <Globe className="w-4 h-4 mt-0.5 shrink-0" />
              <span>SEO settings control how this post appears in search engines. Leave blank to auto-generate from title &amp; excerpt.</span>
            </div>

            <div className="space-y-1.5">
              <Label>SEO Title</Label>
              <Input value={form.seo_title ?? ""} onChange={(e) => set("seo_title", e.target.value)} placeholder={form.title || "Post title for search engines"} />
              <p className="text-xs text-gray-400">{(form.seo_title ?? "").length} / 60 chars recommended</p>
            </div>

            <div className="space-y-1.5">
              <Label>Meta Description</Label>
              <Textarea rows={3} value={form.seo_description ?? ""} onChange={(e) => set("seo_description", e.target.value)} placeholder={form.excerpt || "Description shown in search results (150–160 chars)"} />
              <p className="text-xs text-gray-400">{(form.seo_description ?? "").length} / 160 chars recommended</p>
            </div>

            <div className="space-y-1.5">
              <Label className="flex items-center gap-1.5"><Tag className="w-3.5 h-3.5" /> Keywords</Label>
              <Input value={form.seo_keywords ?? ""} onChange={(e) => set("seo_keywords", e.target.value)} placeholder="deals, marketplace, shopping (comma separated)" />
            </div>

            {/* Live preview card */}
            <div className="space-y-1.5">
              <Label className="text-gray-500">Search Preview</Label>
              <div className="border border-gray-200 rounded-lg p-4 bg-white">
                <p className="text-blue-600 text-base font-medium truncate">{form.seo_title || form.title || "Post Title"}</p>
                <p className="text-green-700 text-xs mt-0.5">neksell.com/blog/{form.slug || "post-slug"}</p>
                <p className="text-sm text-gray-600 mt-1 line-clamp-2">{form.seo_description || form.excerpt || "Post description will appear here in search results."}</p>
              </div>
            </div>
          </div>
        )}

        <DialogFooter className="pt-4 border-t border-gray-100">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          {form.status === "published" && form.slug && (
            <a href={`/blog/${form.slug}`} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" className="gap-1.5"><ExternalLink className="w-3.5 h-3.5" /> View</Button>
            </a>
          )}
          <Button onClick={() => save.mutate()} disabled={save.isPending} className="bg-orange-500 hover:bg-orange-600">
            {save.isPending ? "Saving…" : (post?.id ? "Save Changes" : "Create Post")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ── Main CMS Page ─────────────────────────────────────────── */
export default function AdminCms() {
  const [activeTab, setActiveTab] = useState<"pages" | "blog">("pages");

  /* Pages state */
  const [pageDialogOpen, setPageDialogOpen] = useState(false);
  const [editingPage, setEditingPage]       = useState<CmsPage | null>(null);
  const [deletingPage, setDeletingPage]     = useState<CmsPage | null>(null);

  /* Blog state */
  const [blogDialogOpen, setBlogDialogOpen] = useState(false);
  const [editingPost, setEditingPost]       = useState<BlogPost | null>(null);
  const [deletingPost, setDeletingPost]     = useState<BlogPost | null>(null);
  const [blogSearch, setBlogSearch]         = useState("");

  const { toast } = useToast();
  const qc = useQueryClient();

  /* Data */
  const { data: pages = [], isLoading: pagesLoading } = useQuery<CmsPage[]>({
    queryKey: ["cms-pages"],
    queryFn: () => apiFetch("/admin/cms-pages"),
  });

  const { data: posts = [], isLoading: postsLoading } = useQuery<BlogPost[]>({
    queryKey: ["blog-posts"],
    queryFn: () => apiFetch("/admin/blog"),
  });

  const filteredPosts = posts.filter((p) =>
    !blogSearch || p.title.toLowerCase().includes(blogSearch.toLowerCase()) || (p.excerpt ?? "").toLowerCase().includes(blogSearch.toLowerCase())
  );

  /* Mutations — pages */
  const deletePage = useMutation({
    mutationFn: (id: number) => apiFetch(`/admin/cms-pages/${id}`, { method: "DELETE" }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["cms-pages"] }); toast({ title: "Page deleted" }); setDeletingPage(null); },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const togglePublish = useMutation({
    mutationFn: (p: CmsPage) =>
      apiFetch(`/admin/cms-pages/${p.id}`, { method: "PUT", body: JSON.stringify({ is_published: !p.is_published }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cms-pages"] }),
  });

  /* Mutations — blog */
  const deletePost = useMutation({
    mutationFn: (id: number) => apiFetch(`/admin/blog/${id}`, { method: "DELETE" }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["blog-posts"] }); toast({ title: "Post deleted" }); setDeletingPost(null); },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const togglePostStatus = useMutation({
    mutationFn: (p: BlogPost) =>
      apiFetch(`/admin/blog/${p.id}`, { method: "PUT", body: JSON.stringify({ status: p.status === "published" ? "draft" : "published" }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["blog-posts"] }),
  });

  return (
    <>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Top tabs */}
        <div className="flex items-center justify-between">
          <div className="flex gap-1 bg-gray-100 p-1 rounded-xl">
            {([
              { key: "pages", label: "CMS Pages", Icon: FileText },
              { key: "blog",  label: "Blog",      Icon: BookOpen },
            ] as const).map(({ key, label, Icon }) => (
              <button key={key} onClick={() => setActiveTab(key)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === key ? "bg-white shadow text-orange-600" : "text-gray-600 hover:text-gray-800"}`}>
                <Icon className="w-4 h-4" /> {label}
              </button>
            ))}
          </div>

          {activeTab === "pages" ? (
            <Button onClick={() => { setEditingPage(null); setPageDialogOpen(true); }} className="bg-orange-500 hover:bg-orange-600 gap-2">
              <Plus className="w-4 h-4" /> New Page
            </Button>
          ) : (
            <Button onClick={() => { setEditingPost(null); setBlogDialogOpen(true); }} className="bg-orange-500 hover:bg-orange-600 gap-2">
              <Plus className="w-4 h-4" /> New Post
            </Button>
          )}
        </div>

        {/* ── PAGES TAB ── */}
        {activeTab === "pages" && (
          <>
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: "Total Pages", value: pages.length, icon: FileText, color: "text-blue-500" },
                { label: "Published", value: pages.filter((p) => p.is_published).length, icon: Eye, color: "text-green-500" },
                { label: "Drafts", value: pages.filter((p) => !p.is_published).length, icon: EyeOff, color: "text-gray-400" },
              ].map(({ label, value, icon: Icon, color }) => (
                <div key={label} className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg bg-gray-50 flex items-center justify-center ${color}`}><Icon className="w-5 h-5" /></div>
                  <div><p className="text-2xl font-bold text-gray-800">{value}</p><p className="text-xs text-gray-500">{label}</p></div>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
              {pagesLoading ? (
                <div className="p-12 text-center text-gray-400">Loading pages…</div>
              ) : pages.length === 0 ? (
                <div className="p-12 text-center">
                  <FileText className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500 font-medium">No pages yet</p>
                  <Button className="mt-4 bg-orange-500 hover:bg-orange-600" onClick={() => { setEditingPage(null); setPageDialogOpen(true); }}>
                    <Plus className="w-4 h-4 mr-2" /> Create Page
                  </Button>
                </div>
              ) : (
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>{["Title", "Slug", "Location", "Status", "Updated", "Actions"].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                    ))}</tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {pages.map((page) => {
                      const loc = LOCATION_LABELS[page.location] ?? LOCATION_LABELS.none;
                      const LocIcon = loc.icon;
                      return (
                        <tr key={page.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-3 font-medium text-gray-800">{page.title}</td>
                          <td className="px-4 py-3 text-gray-500 font-mono text-xs">/{page.slug}</td>
                          <td className="px-4 py-3">
                            <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${loc.color}`}>
                              <LocIcon className="w-3 h-3" /> {loc.label}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <button onClick={() => togglePublish.mutate(page)}>
                              {page.is_published
                                ? <Badge className="bg-green-100 text-green-700 hover:bg-green-200 cursor-pointer">Published</Badge>
                                : <Badge variant="outline" className="text-gray-400 cursor-pointer hover:bg-gray-100">Draft</Badge>}
                            </button>
                          </td>
                          <td className="px-4 py-3 text-gray-400 text-xs">{new Date(page.updated_at).toLocaleDateString()}</td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <button onClick={() => { setEditingPage(page); setPageDialogOpen(true); }} className="p-1.5 rounded-md text-gray-400 hover:text-orange-500 hover:bg-orange-50 transition-colors"><Pencil className="w-4 h-4" /></button>
                              <button onClick={() => setDeletingPage(page)} className="p-1.5 rounded-md text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"><Trash2 className="w-4 h-4" /></button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}

        {/* ── BLOG TAB ── */}
        {activeTab === "blog" && (
          <>
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: "Total Posts", value: posts.length, icon: BookOpen, color: "text-orange-500" },
                { label: "Published", value: posts.filter((p) => p.status === "published").length, icon: Eye, color: "text-green-500" },
                { label: "Drafts", value: posts.filter((p) => p.status === "draft").length, icon: EyeOff, color: "text-gray-400" },
              ].map(({ label, value, icon: Icon, color }) => (
                <div key={label} className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg bg-gray-50 flex items-center justify-center ${color}`}><Icon className="w-5 h-5" /></div>
                  <div><p className="text-2xl font-bold text-gray-800">{value}</p><p className="text-xs text-gray-500">{label}</p></div>
                </div>
              ))}
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input className="pl-9" placeholder="Search posts…" value={blogSearch} onChange={(e) => setBlogSearch(e.target.value)} />
            </div>

            <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
              {postsLoading ? (
                <div className="p-12 text-center text-gray-400">Loading posts…</div>
              ) : filteredPosts.length === 0 ? (
                <div className="p-12 text-center">
                  <BookOpen className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500 font-medium">{blogSearch ? "No posts match your search" : "No blog posts yet"}</p>
                  {!blogSearch && (
                    <Button className="mt-4 bg-orange-500 hover:bg-orange-600" onClick={() => { setEditingPost(null); setBlogDialogOpen(true); }}>
                      <Plus className="w-4 h-4 mr-2" /> Write First Post
                    </Button>
                  )}
                </div>
              ) : (
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>{["Post", "Slug", "Status", "Author", "Published", "Actions"].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                    ))}</tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {filteredPosts.map((post) => (
                      <tr key={post.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            {post.cover_image
                              ? <img src={post.cover_image} alt="" className="w-10 h-10 rounded-lg object-cover shrink-0 border border-gray-100" />
                              : <div className="w-10 h-10 rounded-lg bg-orange-50 flex items-center justify-center shrink-0"><BookOpen className="w-4 h-4 text-orange-400" /></div>}
                            <div>
                              <p className="font-medium text-gray-800 line-clamp-1">{post.title}</p>
                              {post.excerpt && <p className="text-xs text-gray-400 line-clamp-1 mt-0.5">{post.excerpt}</p>}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-gray-500 font-mono text-xs">/blog/{post.slug}</td>
                        <td className="px-4 py-3">
                          <button onClick={() => togglePostStatus.mutate(post)}>
                            {post.status === "published"
                              ? <Badge className="bg-green-100 text-green-700 hover:bg-green-200 cursor-pointer">Published</Badge>
                              : <Badge variant="outline" className="text-gray-400 cursor-pointer hover:bg-gray-100">Draft</Badge>}
                          </button>
                        </td>
                        <td className="px-4 py-3 text-gray-500 text-xs">{post.author_name ?? "—"}</td>
                        <td className="px-4 py-3 text-gray-400 text-xs">
                          {post.published_at ? new Date(post.published_at).toLocaleDateString() : "—"}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            {post.status === "published" && (
                              <a href={`/blog/${post.slug}`} target="_blank" rel="noopener noreferrer" className="p-1.5 rounded-md text-gray-400 hover:text-blue-500 hover:bg-blue-50 transition-colors"><ExternalLink className="w-4 h-4" /></a>
                            )}
                            <button onClick={() => { setEditingPost(post); setBlogDialogOpen(true); }} className="p-1.5 rounded-md text-gray-400 hover:text-orange-500 hover:bg-orange-50 transition-colors"><Pencil className="w-4 h-4" /></button>
                            <button onClick={() => setDeletingPost(post)} className="p-1.5 rounded-md text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"><Trash2 className="w-4 h-4" /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}
      </div>

      {/* Dialogs */}
      <PageDialog open={pageDialogOpen} onClose={() => setPageDialogOpen(false)} page={editingPage} />
      <BlogDialog open={blogDialogOpen} onClose={() => setBlogDialogOpen(false)} post={editingPost} />

      {/* Delete page */}
      <AlertDialog open={!!deletingPage} onOpenChange={(o) => { if (!o) setDeletingPage(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete "{deletingPage?.title}"?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-red-600 hover:bg-red-700" onClick={() => deletingPage && deletePage.mutate(deletingPage.id)}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete post */}
      <AlertDialog open={!!deletingPost} onOpenChange={(o) => { if (!o) setDeletingPost(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete "{deletingPost?.title}"?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-red-600 hover:bg-red-700" onClick={() => deletingPost && deletePost.mutate(deletingPost.id)}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
