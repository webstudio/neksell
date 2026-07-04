import { useEffect, useRef, useState } from "react";
import { useLocation, useRoute } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  useCreateProduct,
  useUpdateProduct,
  useGetProduct,
  useListCategories,
  useReplaceProductVariants,
  getListProductsQueryKey,
  getGetProductQueryKey,
  getListCategoriesQueryKey,
  useGetMySellerProfile,
  getGetMySellerProfileQueryKey,
} from "@workspace/api-client-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Plus, Trash2, ImageIcon, Youtube, GripVertical, Upload, Loader2, Tag, X, Layers, Crown, Lock, ShieldCheck } from "lucide-react";
import { Link } from "wouter";

const UNIT_OPTIONS = [
  { value: "piece", label: "Piece" },
  { value: "pair", label: "Pair" },
  { value: "set", label: "Set" },
  { value: "box", label: "Box" },
  { value: "pack", label: "Pack" },
  { value: "kg", label: "Kilogram (kg)" },
  { value: "g", label: "Gram (g)" },
  { value: "lb", label: "Pound (lb)" },
  { value: "liter", label: "Liter (L)" },
  { value: "ml", label: "Milliliter (ml)" },
  { value: "meter", label: "Meter (m)" },
  { value: "cm", label: "Centimeter (cm)" },
  { value: "roll", label: "Roll" },
  { value: "bag", label: "Bag" },
  { value: "bottle", label: "Bottle" },
  { value: "can", label: "Can" },
  { value: "tube", label: "Tube" },
];

const schema = z.object({
  name: z.string().min(1, "Name required"),
  description: z.string().optional(),
  price: z.coerce.number().min(0.01, "Price required"),
  compare_price: z.coerce.number().optional(),
  stock: z.coerce.number().int().min(0).default(0),
  sku: z.string().optional(),
  unit: z.string().optional(),
  category_id: z.coerce.number({ message: "Please select a category" }).int().positive("Please select a category"),
  status: z.enum(["draft", "active", "inactive"]).default("draft"),
  video_url: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

type VariantRow = {
  attribute_name: string;
  attribute_value: string;
  sku: string;
  price_modifier: number;
  stock: number;
  image_url: string;
};

function isYouTubeUrl(url: string) {
  return /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)/.test(url);
}

function extractYouTubeId(url: string): string | null {
  const m = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/);
  return m ? m[1] : null;
}

async function uploadImageFile(file: File): Promise<string> {
  const token = localStorage.getItem("token");
  const fd = new FormData();
  fd.append("file", file);
  const res = await fetch("/api/upload/image", {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    body: fd,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "Upload failed");
  }
  const json = await res.json();
  return json.url as string;
}

/* ── Gallery Image Manager ──────────────────────────────────────── */
function GalleryManager({ images, onChange }: { images: string[]; onChange: (imgs: string[]) => void }) {
  const [newUrl, setNewUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const add = () => {
    const url = newUrl.trim();
    if (!url) return;
    onChange([...images, url]);
    setNewUrl("");
  };

  const remove = (idx: number) => onChange(images.filter((_, i) => i !== idx));

  const update = (idx: number, val: string) => {
    const next = [...images];
    next[idx] = val;
    onChange(next);
  };

  const onFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files)) {
        const url = await uploadImageFile(file);
        uploaded.push(url);
      }
      onChange([...images, ...uploaded]);
      toast({ title: `${uploaded.length} image${uploaded.length !== 1 ? "s" : ""} uploaded` });
    } catch (e: any) {
      toast({ title: "Upload failed", description: e.message ?? String(e), variant: "destructive" });
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      {images.map((url, i) => (
        <div key={i} className="flex items-center gap-2">
          <div className="shrink-0 text-gray-300">
            <GripVertical className="w-4 h-4" />
          </div>
          {url && (
            <div className="shrink-0 w-10 h-10 rounded-lg border border-gray-200 overflow-hidden bg-gray-50">
              <img src={url} alt="" className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
            </div>
          )}
          <Input
            value={url}
            onChange={(e) => update(i, e.target.value)}
            placeholder="https://example.com/image.jpg"
            className="flex-1 text-sm"
          />
          <button
            type="button"
            onClick={() => remove(i)}
            className="shrink-0 p-1.5 rounded-lg text-red-400 hover:text-red-600 hover:bg-red-50 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ))}

      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
        multiple
        className="hidden"
        onChange={(e) => onFiles(e.target.files)}
        data-testid="input-file-upload"
      />

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="default"
          size="sm"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="gap-1.5 shrink-0"
          data-testid="button-upload-image"
        >
          {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
          {uploading ? "Uploading…" : "Upload from device"}
        </Button>
      </div>

      <div className="flex gap-2">
        <Input
          value={newUrl}
          onChange={(e) => setNewUrl(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }}
          placeholder="…or paste an image URL"
          className="flex-1 text-sm"
        />
        <Button type="button" variant="outline" size="sm" onClick={add} className="gap-1.5 shrink-0">
          <Plus className="w-3.5 h-3.5" /> Add
        </Button>
      </div>

      {images.length === 0 && (
        <p className="text-xs text-gray-400">No images yet. Upload from your device or paste an image URL.</p>
      )}
    </div>
  );
}

/* ── Tags Manager ───────────────────────────────────────────────── */
function TagsManager({ tags, onChange }: { tags: string[]; onChange: (t: string[]) => void }) {
  const [input, setInput] = useState("");

  const add = () => {
    const v = input.trim().replace(/,$/, "").trim();
    if (!v) return;
    if (!tags.includes(v)) onChange([...tags, v]);
    setInput("");
  };

  const remove = (t: string) => onChange(tags.filter((x) => x !== t));

  return (
    <div className="space-y-2">
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {tags.map((t) => (
            <span key={t} className="inline-flex items-center gap-1 rounded-full bg-gray-900 text-white text-xs px-2.5 py-1">
              {t}
              <button type="button" onClick={() => remove(t)} className="hover:text-red-300" data-testid={`button-remove-tag-${t}`}>
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      )}
      <div className="flex gap-2">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); add(); } }}
          placeholder="Type a tag and press Enter (e.g. summer, sale)"
          className="flex-1 text-sm"
          data-testid="input-tag"
        />
        <Button type="button" variant="outline" size="sm" onClick={add} className="gap-1.5 shrink-0">
          <Plus className="w-3.5 h-3.5" /> Add
        </Button>
      </div>
    </div>
  );
}

/* ── Variations Manager ─────────────────────────────────────────── */
function VariationsManager({ variants, onChange }: { variants: VariantRow[]; onChange: (v: VariantRow[]) => void }) {
  const addRow = () =>
    onChange([...variants, { attribute_name: "", attribute_value: "", sku: "", price_modifier: 0, stock: 0, image_url: "" }]);

  const removeRow = (idx: number) => onChange(variants.filter((_, i) => i !== idx));

  const update = (idx: number, key: keyof VariantRow, val: string) => {
    const next = [...variants];
    next[idx] = {
      ...next[idx],
      [key]: key === "price_modifier" || key === "stock" ? (val === "" ? 0 : Number(val)) : val,
    };
    onChange(next);
  };

  return (
    <div className="space-y-3">
      {variants.map((v, i) => (
        <div key={i} className="rounded-lg border border-gray-200 p-3 space-y-2 bg-white">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">Variant {i + 1}</span>
            <button
              type="button"
              onClick={() => removeRow(i)}
              className="p-1 rounded text-red-400 hover:text-red-600 hover:bg-red-50"
              data-testid={`button-remove-variant-${i}`}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Input
              value={v.attribute_name}
              onChange={(e) => update(i, "attribute_name", e.target.value)}
              placeholder="Option name (e.g. Size)"
              className="text-sm"
              data-testid={`input-variant-name-${i}`}
            />
            <Input
              value={v.attribute_value}
              onChange={(e) => update(i, "attribute_value", e.target.value)}
              placeholder="Option value (e.g. Large)"
              className="text-sm"
              data-testid={`input-variant-value-${i}`}
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-[11px] text-gray-400">Price +/- ($)</label>
              <Input
                type="number"
                step="0.01"
                value={v.price_modifier}
                onChange={(e) => update(i, "price_modifier", e.target.value)}
                className="text-sm"
                data-testid={`input-variant-price-${i}`}
              />
            </div>
            <div>
              <label className="text-[11px] text-gray-400">Stock</label>
              <Input
                type="number"
                value={v.stock}
                onChange={(e) => update(i, "stock", e.target.value)}
                className="text-sm"
                data-testid={`input-variant-stock-${i}`}
              />
            </div>
            <div>
              <label className="text-[11px] text-gray-400">SKU</label>
              <Input
                value={v.sku}
                onChange={(e) => update(i, "sku", e.target.value)}
                placeholder="Optional"
                className="text-sm"
                data-testid={`input-variant-sku-${i}`}
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            {v.image_url && (
              <div className="w-10 h-10 rounded-lg border border-gray-200 overflow-hidden shrink-0 bg-gray-50">
                <img src={v.image_url} alt="" className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
              </div>
            )}
            <div className="flex-1">
              <label className="text-[11px] text-gray-400">Photo URL <span className="text-gray-300">(optional — shown when this variant is selected)</span></label>
              <Input
                value={v.image_url}
                onChange={(e) => update(i, "image_url", e.target.value)}
                placeholder="https://example.com/variant-photo.jpg"
                className="text-sm"
                data-testid={`input-variant-image-${i}`}
              />
            </div>
          </div>
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" onClick={addRow} className="gap-1.5" data-testid="button-add-variant">
        <Plus className="w-3.5 h-3.5" /> Add variation
      </Button>
      {variants.length === 0 && (
        <p className="text-xs text-gray-400">No variations. Add options like Size or Color, each with its own stock and price adjustment.</p>
      )}
    </div>
  );
}

export default function SellerProductForm() {
  const [, params] = useRoute("/seller/products/:id/edit");
  const isEdit = !!params?.id;
  const productId = params?.id ? parseInt(params.id, 10) : undefined;

  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [variants, setVariants] = useState<VariantRow[]>([]);

  const { data: seller } = useGetMySellerProfile({ query: { queryKey: getGetMySellerProfileQueryKey() } });
  const { data: categories } = useListCategories({ query: { queryKey: getListCategoriesQueryKey() } });
  const { data: product } = useGetProduct(productId!, {
    query: { enabled: isEdit && !!productId, queryKey: getGetProductQueryKey(productId!) },
  });

  // Membership gate — only on NEW product, not edits
  const { data: membershipData, isLoading: membershipLoading } = useQuery<{ membership: { plan_name: string } | null }>({
    queryKey: ["seller-membership"],
    queryFn: () =>
      fetch("/api/seller/membership", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token") ?? ""}` },
      }).then(r => r.json()),
    enabled: !isEdit,
  });

  // Verification gate — only on NEW product, not edits
  const { data: verificationData, isLoading: verificationLoading } = useQuery<{ verified: boolean }>({
    queryKey: ["seller-verification"],
    queryFn: () =>
      fetch("/api/sellers/me/verification", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token") ?? ""}` },
      }).then(r => r.json()),
    enabled: !isEdit,
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", description: "", price: 0, stock: 0, status: "draft", video_url: "" },
  });

  useEffect(() => {
    if (product && isEdit) {
      form.reset({
        name: product.name,
        description: product.description ?? "",
        price: product.price,
        compare_price: product.compare_price ?? undefined,
        stock: product.stock,
        sku: product.sku ?? "",
        unit: (product as any).unit ?? "",
        category_id: product.category_id ?? undefined,
        status: (product.status as "draft" | "active" | "inactive") ?? "draft",
        video_url: (product as any).video_url ?? "",
      });
      setGalleryImages(product.images ?? []);
      setTags(((product as any).tags as string[]) ?? []);
      const loadedVariants = ((product as any).variants as any[]) ?? [];
      setVariants(
        loadedVariants.map((v) => ({
          attribute_name: v.attribute_name ?? "",
          attribute_value: v.attribute_value ?? "",
          sku: v.sku ?? "",
          price_modifier: v.price_modifier ?? 0,
          stock: v.stock ?? 0,
          image_url: v.image_url ?? "",
        })),
      );
    }
  }, [product, isEdit]);

  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const replaceVariants = useReplaceProductVariants();

  async function saveVariants(pid: number) {
    const cleaned = variants
      .filter((v) => v.attribute_name.trim() && v.attribute_value.trim())
      .map((v, idx) => ({
        attribute_name: v.attribute_name.trim(),
        attribute_value: v.attribute_value.trim(),
        sku: v.sku.trim() || null,
        price_modifier: Number(v.price_modifier) || 0,
        stock: Number(v.stock) || 0,
        image_url: v.image_url?.trim() || null,
        sort_order: idx,
      }));
    await replaceVariants.mutateAsync({ id: pid, data: { variants: cleaned } });
  }

  async function onSubmit(values: FormValues) {
    const payload = {
      ...values,
      images: galleryImages.filter(Boolean),
      video_url: values.video_url?.trim() || undefined,
      tags,
    };
    try {
      let pid = productId;
      if (isEdit && productId) {
        await updateProduct.mutateAsync({ id: productId, data: payload });
        pid = productId;
      } else {
        const created = await createProduct.mutateAsync({ data: payload });
        pid = (created as any).id as number;
      }
      if (pid) await saveVariants(pid);

      queryClient.invalidateQueries({ queryKey: ["seller/products"] });
      queryClient.invalidateQueries({ queryKey: getListProductsQueryKey({ seller_id: seller?.id }) });
      if (pid) queryClient.invalidateQueries({ queryKey: getGetProductQueryKey(pid) });
      toast({ title: isEdit ? "Product updated" : "Product created" });
      setLocation("/seller/products");
    } catch (e: any) {
      const msg = e?.response?.data?.error || e?.message || String(e);
      toast({ title: isEdit ? "Failed to update product" : "Failed to create product", description: msg, variant: "destructive" });
    }
  }

  const isPending = createProduct.isPending || updateProduct.isPending || replaceVariants.isPending;
  const videoUrl = form.watch("video_url") ?? "";
  const videoId = extractYouTubeId(videoUrl);

  /* Avoid a flash of the raw form before membership/verification checks resolve */
  if (!isEdit && (membershipLoading || verificationLoading)) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 flex justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
      </div>
    );
  }

  /* Membership gate on new product */
  if (!isEdit && !membershipLoading && !membershipData?.membership) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <Link href="/seller/products">
          <Button variant="ghost" size="sm" className="mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to Products
          </Button>
        </Link>
        <div className="bg-gradient-to-br from-orange-50 to-amber-50 border-2 border-orange-200 rounded-2xl p-10 text-center">
          <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-5">
            <Lock className="w-8 h-8 text-orange-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Membership Required</h2>
          <p className="text-gray-500 mb-6 max-w-sm mx-auto">
            You need an active membership plan before listing products. The Starter plan is completely free.
          </p>
          <Link href="/seller/membership">
            <button className="inline-flex items-center gap-2 px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-xl transition-colors shadow">
              <Crown className="w-5 h-5" />
              Get a Membership Plan
            </button>
          </Link>
        </div>
      </div>
    );
  }

  /* Verification gate on new product */
  if (!isEdit && !verificationLoading && !verificationData?.verified) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <Link href="/seller/products">
          <Button variant="ghost" size="sm" className="mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to Products
          </Button>
        </Link>
        <div className="bg-gradient-to-br from-orange-50 to-amber-50 border-2 border-orange-200 rounded-2xl p-10 text-center">
          <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-5">
            <Lock className="w-8 h-8 text-orange-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Verification Required</h2>
          <p className="text-gray-500 mb-6 max-w-sm mx-auto">
            Please verify your email, phone number, and company documents before listing products.
          </p>
          <Link href="/seller/verification">
            <button className="inline-flex items-center gap-2 px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-xl transition-colors shadow">
              <ShieldCheck className="w-5 h-5" />
              Complete Verification
            </button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <Link href="/seller/products">
        <Button variant="ghost" size="sm" className="mb-4" data-testid="button-back">
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to Products
        </Button>
      </Link>
      <h1 className="text-2xl font-bold mb-6">{isEdit ? "Edit Product" : "New Product"}</h1>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          {/* Basic Info */}
          <FormField control={form.control} name="name" render={({ field }) => (
            <FormItem>
              <FormLabel>Product Name</FormLabel>
              <FormControl><Input {...field} data-testid="input-product-name" placeholder="Enter product name" /></FormControl>
              <FormMessage />
            </FormItem>
          )} />

          <FormField control={form.control} name="description" render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl><Textarea {...field} rows={4} data-testid="input-description" placeholder="Describe your product..." /></FormControl>
              <FormMessage />
            </FormItem>
          )} />

          <div className="grid grid-cols-2 gap-4">
            <FormField control={form.control} name="price" render={({ field }) => (
              <FormItem>
                <FormLabel>Price ($)</FormLabel>
                <FormControl><Input type="number" step="0.01" {...field} data-testid="input-price" /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="compare_price" render={({ field }) => (
              <FormItem>
                <FormLabel>Compare Price ($)</FormLabel>
                <FormControl><Input type="number" step="0.01" {...field} data-testid="input-compare-price" /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <FormField control={form.control} name="stock" render={({ field }) => (
              <FormItem>
                <FormLabel>Stock</FormLabel>
                <FormControl><Input type="number" {...field} data-testid="input-stock" /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="sku" render={({ field }) => (
              <FormItem>
                <FormLabel>SKU</FormLabel>
                <FormControl><Input {...field} data-testid="input-sku" placeholder="Optional" /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
          </div>

          <FormField control={form.control} name="unit" render={({ field }) => (
            <FormItem>
              <FormLabel>Unit of Measurement <span className="text-gray-400 font-normal text-xs">(optional)</span></FormLabel>
              <Select onValueChange={field.onChange} value={field.value ?? ""}>
                <FormControl>
                  <SelectTrigger data-testid="select-unit">
                    <SelectValue placeholder="e.g. piece, kg, liter…" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="">No unit</SelectItem>
                  {UNIT_OPTIONS.map((u) => (
                    <SelectItem key={u.value} value={u.value}>{u.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )} />

          <FormField control={form.control} name="category_id" render={({ field }) => (
            <FormItem>
              <FormLabel>Category</FormLabel>
              <Select onValueChange={(v) => field.onChange(parseInt(v, 10))} value={field.value?.toString()}>
                <FormControl>
                  <SelectTrigger data-testid="select-category">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {(categories ?? []).map((cat) => (
                    <SelectItem key={cat.id} value={cat.id.toString()}>{cat.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )} />

          <FormField control={form.control} name="status" render={({ field }) => (
            <FormItem>
              <FormLabel>Status</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger data-testid="select-status">
                    <SelectValue />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )} />

          {/* ── Gallery ───────────────────────────────────── */}
          <div className="border border-gray-100 rounded-xl p-4 space-y-3 bg-gray-50/50">
            <div className="flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-semibold text-gray-700">Product Images</span>
              <span className="text-xs text-gray-400 ml-auto">{galleryImages.length} image{galleryImages.length !== 1 ? "s" : ""}</span>
            </div>
            <GalleryManager images={galleryImages} onChange={setGalleryImages} />
          </div>

          {/* ── Tags ──────────────────────────────────────── */}
          <div className="border border-gray-100 rounded-xl p-4 space-y-3 bg-gray-50/50">
            <div className="flex items-center gap-2">
              <Tag className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-semibold text-gray-700">Tags</span>
              <span className="text-xs text-gray-400 ml-auto">{tags.length}</span>
            </div>
            <TagsManager tags={tags} onChange={setTags} />
          </div>

          {/* ── Variations ────────────────────────────────── */}
          <div className="border border-gray-100 rounded-xl p-4 space-y-3 bg-gray-50/50">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-semibold text-gray-700">Variations</span>
              <span className="text-xs text-gray-400 ml-auto">{variants.length}</span>
            </div>
            <VariationsManager variants={variants} onChange={setVariants} />
          </div>

          {/* ── Video URL ─────────────────────────────────── */}
          <div className="border border-gray-100 rounded-xl p-4 space-y-3 bg-gray-50/50">
            <div className="flex items-center gap-2">
              <Youtube className="w-4 h-4 text-red-500" />
              <span className="text-sm font-semibold text-gray-700">Product Video</span>
              <span className="text-xs text-gray-400 ml-1">(optional)</span>
            </div>
            <FormField control={form.control} name="video_url" render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input
                    {...field}
                    placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
                    className="text-sm"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />
            {videoId && (
              <div className="rounded-lg overflow-hidden border border-gray-200 bg-black" style={{ aspectRatio: "16/9" }}>
                <iframe
                  src={`https://www.youtube.com/embed/${videoId}?rel=0`}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  title="Video preview"
                />
              </div>
            )}
            {videoUrl && !videoId && (
              <p className="text-xs text-amber-600">Not a recognised YouTube URL. Paste a youtube.com or youtu.be link.</p>
            )}
            {!videoUrl && (
              <p className="text-xs text-gray-400">Paste a YouTube link — it will appear as the last item in the product gallery.</p>
            )}
          </div>

          <Button type="submit" disabled={isPending} data-testid="button-submit" className="w-full">
            {isPending ? "Saving..." : isEdit ? "Save Changes" : "Create Product"}
          </Button>
        </form>
      </Form>
    </div>
  );
}
