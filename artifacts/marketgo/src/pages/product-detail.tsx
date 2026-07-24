import { useRoute, Link, useLocation } from "wouter";
import { useGetProduct, getGetProductQueryKey, useAddToCart, useAddToWishlist, getGetCartQueryKey } from "@workspace/api-client-react";
import { Store, Star, BadgeCheck, ThumbsUp, Send, PlayCircle, ChevronLeft, ChevronRight, Heart, Share2, Minus, Plus, Tag, ChevronDown, Check, Percent } from "lucide-react";
import { useAuth } from "../lib/auth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useState, useCallback, useRef, useEffect } from "react";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import { useCurrency } from "@/lib/currency";
import { useI18n } from "@/lib/i18n";

/* ── Variant types & helpers ──────────────────────────────────── */
type Variant = {
  id: number;
  attribute_name: string;
  attribute_value: string;
  price_modifier: number;
  stock: number;
  sku?: string | null;
  image_url?: string | null;
};

const COLOR_KEYWORDS: Record<string, string> = {
  black: "#111827", white: "#f9fafb", red: "#ef4444", blue: "#3b82f6",
  green: "#22c55e", yellow: "#eab308", orange: "#f97316", purple: "#a855f7",
  pink: "#ec4899", gray: "#9ca3af", grey: "#9ca3af", brown: "#78350f",
  navy: "#1e3a5f", beige: "#d4b483", tan: "#c49a5a", burgundy: "#7c1d3f",
  gold: "#f59e0b", silver: "#94a3b8", teal: "#14b8a6", "midnight blue": "#1e3a6e",
  "space black": "#1f2937", "forest green": "#166534", "triple white": "#f3f4f6",
  "dark wash": "#374151", "classic blue": "#2563eb", "titanium black": "#1f2937",
  "titanium gray": "#6b7280", "titanium violet": "#7c3aed", "titanium yellow": "#ca8a04",
  "black/white": "#111827", "blue/white": "#3b82f6", "red/black": "#ef4444",
};

function resolveColor(value: string): string | null {
  const lower = value.toLowerCase();
  if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value)) return value;
  const entries = Object.entries(COLOR_KEYWORDS).sort((a, b) => b[0].length - a[0].length);
  for (const [key, hex] of entries) {
    if (lower.includes(key)) return hex;
  }
  return null;
}

function isColorAttr(name: string) {
  return /colou?r/i.test(name);
}

/* ── VariantSelector ──────────────────────────────────────────── */
function VariantSelector({
  variants,
  selected,
  onChange,
  priceCurrency = "USD",
}: {
  variants: Variant[];
  selected: Record<string, string>;
  onChange: (updated: Record<string, string>) => void;
  priceCurrency?: string;
}) {
  const { format } = useCurrency();
  const groups = variants.reduce<Record<string, Variant[]>>((acc, v) => {
    (acc[v.attribute_name] ??= []).push(v);
    return acc;
  }, {});

  if (Object.keys(groups).length === 0) return null;

  const select = (attrName: string, attrValue: string) => {
    onChange({ ...selected, [attrName]: attrValue });
  };

  return (
    <div className="py-3 border-t border-gray-100 space-y-4">
      {Object.entries(groups).map(([attrName, options]) => {
        const isColor = isColorAttr(attrName);
        const selectedVal = selected[attrName];
        return (
          <div key={attrName}>
            <div className="flex items-baseline gap-2 mb-2">
              <span className="text-sm text-gray-500 w-24 shrink-0">{attrName}</span>
              {selectedVal && (
                <span className="text-sm font-semibold text-gray-800">{selectedVal}</span>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {options.map((opt) => {
                const isSelected = selectedVal === opt.attribute_value;
                const outOfStock = opt.stock === 0;
                if (isColor) {
                  const hex = resolveColor(opt.attribute_value);
                  const isLight = hex ? isLightColor(hex) : false;
                  return (
                    <button
                      key={opt.attribute_value}
                      title={opt.attribute_value}
                      onClick={() => !outOfStock && select(attrName, opt.attribute_value)}
                      disabled={outOfStock}
                      className={`relative w-9 h-9 rounded-full border-2 transition-all ${
                        isSelected ? "border-orange-500 scale-110 shadow-md" : "border-gray-200 hover:border-gray-400"
                      } ${outOfStock ? "opacity-40 cursor-not-allowed" : "cursor-pointer"}`}
                      style={hex ? { backgroundColor: hex } : { background: "conic-gradient(red, yellow, lime, aqua, blue, magenta, red)" }}
                    >
                      {isSelected && (
                        <Check className={`w-4 h-4 absolute inset-0 m-auto ${isLight ? "text-gray-800" : "text-white"}`} />
                      )}
                      {outOfStock && (
                        <div className="absolute inset-0 rounded-full bg-white/60 flex items-center justify-center">
                          <div className="w-full h-px bg-gray-400 rotate-45 absolute" />
                        </div>
                      )}
                    </button>
                  );
                }
                return (
                  <button
                    key={opt.attribute_value}
                    onClick={() => !outOfStock && select(attrName, opt.attribute_value)}
                    disabled={outOfStock}
                    className={`relative px-3.5 py-1.5 rounded-lg text-sm font-medium border transition-all ${
                      isSelected
                        ? "border-orange-500 bg-orange-50 text-orange-700 shadow-sm"
                        : outOfStock
                        ? "border-gray-200 text-gray-300 cursor-not-allowed"
                        : "border-gray-200 text-gray-700 hover:border-orange-400 hover:text-orange-600"
                    }`}
                  >
                    {opt.attribute_value}
                    {opt.price_modifier > 0 && (
                      <span className="ml-1 text-xs text-gray-400">+{format(opt.price_modifier, priceCurrency)}</span>
                    )}
                    {opt.price_modifier < 0 && (
                      <span className="ml-1 text-xs text-green-500">-{format(Math.abs(opt.price_modifier), priceCurrency)}</span>
                    )}
                    {outOfStock && (
                      <div className="absolute inset-0 rounded-lg overflow-hidden pointer-events-none">
                        <div className="absolute left-0 top-1/2 w-full h-px bg-gray-300 rotate-[-10deg]" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function isLightColor(hex: string): boolean {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 160;
}

type ActiveCoupon = { id: number; code: string; discount_type: string; discount_value: number; min_order_amount?: number; max_discount?: number; expires_at?: string };

function useActiveCoupons() {
  return useQuery<{ coupons: ActiveCoupon[] }>({
    queryKey: ["coupons/active"],
    queryFn: () => fetch("/api/coupons/active").then((r) => r.json()),
    staleTime: 60_000,
  });
}

/* ── Gallery helpers ───────────────────────────────────────────── */
function extractYouTubeId(url: string): string | null {
  const m = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/);
  return m ? m[1] : null;
}
function toYouTubeEmbed(url: string) {
  const id = extractYouTubeId(url);
  return id ? `https://www.youtube.com/embed/${id}?rel=0` : url;
}
function youTubeThumbnail(url: string) {
  const id = extractYouTubeId(url);
  return id ? `https://img.youtube.com/vi/${id}/mqdefault.jpg` : null;
}
type GalleryItem = { type: "image"; src: string } | { type: "video"; url: string };

function ProductGallery({ items }: { items: GalleryItem[] }) {
  const [active, setActive] = useState(0);
  const stripRef = useRef<HTMLDivElement>(null);

  if (items.length === 0) {
    return (
      <div className="bg-muted rounded-2xl overflow-hidden aspect-square border border-border/50 flex items-center justify-center text-muted-foreground text-sm">
        No image available
      </div>
    );
  }

  const current = items[active];
  const prev = () => setActive((i) => (i - 1 + items.length) % items.length);
  const next = () => setActive((i) => (i + 1) % items.length);

  const scrollThumb = (idx: number) => {
    if (!stripRef.current) return;
    const thumb = stripRef.current.children[idx] as HTMLElement;
    if (thumb) thumb.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  };

  const go = (idx: number) => { setActive(idx); scrollThumb(idx); };

  return (
    <div className="flex flex-col gap-3">
      {/* Main viewer */}
      <div className="relative bg-gray-50 rounded-2xl overflow-hidden border border-border/50" style={{ aspectRatio: "4/3" }}>
        {current.type === "image" ? (
          <img
            key={current.src}
            src={current.src}
            alt="Product"
            className="w-full h-full object-contain"
          />
        ) : (
          <iframe
            key={current.url}
            src={toYouTubeEmbed(current.url)}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            title="Product video"
          />
        )}

        {/* Nav arrows — only if more than 1 item */}
        {items.length > 1 && (
          <>
            <button
              onClick={prev}
              className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center transition-colors"
              aria-label="Previous"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={next}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center transition-colors"
              aria-label="Next"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}

        {/* Dot indicators for small galleries */}
        {items.length > 1 && items.length <= 8 && (
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5">
            {items.map((_, i) => (
              <button
                key={i}
                onClick={() => go(i)}
                className={`w-1.5 h-1.5 rounded-full transition-all ${i === active ? "bg-white w-4" : "bg-white/50"}`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Thumbnail strip */}
      {items.length > 1 && (
        <div
          ref={stripRef}
          className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin scrollbar-thumb-gray-200"
          style={{ scrollbarWidth: "thin" }}
        >
          {items.map((item, i) => {
            const isActive = i === active;
            const thumbSrc = item.type === "image" ? item.src : youTubeThumbnail(item.url);
            return (
              <button
                key={i}
                onClick={() => go(i)}
                className={`relative shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${
                  isActive
                    ? "border-orange-500 ring-2 ring-orange-200"
                    : "border-gray-200 hover:border-gray-400 opacity-70 hover:opacity-100"
                }`}
              >
                {thumbSrc ? (
                  <img src={thumbSrc} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                    <PlayCircle className="w-6 h-6 text-gray-400" />
                  </div>
                )}
                {item.type === "video" && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                    <PlayCircle className="w-5 h-5 text-white drop-shadow" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

type Review = {
  id: number;
  user_id: number;
  rating: number;
  title?: string;
  body?: string;
  created_at: string;
  user?: { id: number; name: string; avatar?: string };
};

function StarPicker({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onMouseEnter={() => setHover(n)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange(n)}
          className="focus:outline-none"
        >
          <Star
            className={`w-7 h-7 transition-colors ${
              n <= (hover || value)
                ? "fill-yellow-400 text-yellow-400"
                : "fill-gray-200 text-gray-200"
            }`}
          />
        </button>
      ))}
    </div>
  );
}

function ReviewCard({ review }: { review: Review }) {
  const initials = review.user?.name?.slice(0, 2).toUpperCase() ?? "?";
  const date = review.created_at
    ? new Date(review.created_at).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "";

  return (
    <div className="border border-gray-100 rounded-xl p-5 bg-white">
      <div className="flex items-start gap-3 mb-3">
        <div className="w-9 h-9 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-bold text-xs shrink-0 overflow-hidden">
          {review.user?.avatar ? (
            <img src={review.user.avatar} alt={review.user.name} className="w-full h-full object-cover" />
          ) : (
            initials
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-sm font-semibold text-gray-800">{review.user?.name ?? "Anonymous"}</span>
            <span className="text-xs text-gray-400">{date}</span>
          </div>
          <div className="flex items-center gap-0.5 mt-0.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`w-3.5 h-3.5 ${
                  i < review.rating ? "fill-yellow-400 text-yellow-400" : "fill-gray-200 text-gray-200"
                }`}
              />
            ))}
            <span className="text-xs text-gray-500 ml-1">{review.rating}/5</span>
          </div>
        </div>
      </div>
      {review.title && (
        <p className="text-sm font-semibold text-gray-800 mb-1">{review.title}</p>
      )}
      {review.body && (
        <p className="text-sm text-gray-600 leading-relaxed">{review.body}</p>
      )}
    </div>
  );
}

export default function ProductDetail() {
  const [, params] = useRoute("/products/:id");
  const [, navigate] = useLocation();
  const id = Number(params?.id);
  const { user } = useAuth();
  const { format } = useCurrency();
  const { t, lang } = useI18n();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [quantity, setQuantity] = useState(1);
  const [wishlisted, setWishlisted] = useState(false);
  const [promoOpen, setPromoOpen] = useState(false);
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});

  const [reviewRating, setReviewRating] = useState(0);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewBody, setReviewBody] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const BASE_URL = import.meta.env.BASE_URL.replace(/\/$/, "");
  const { data: product, isLoading } = useGetProduct(id, {
    query: {
      enabled: !!id && !isNaN(id),
      queryKey: [...getGetProductQueryKey(id), lang],
      queryFn: async () => {
        const langParam = lang !== "en" ? `?lang=${lang}` : "";
        const r = await fetch(`${BASE_URL}/api/products/${id}${langParam}`);
        return r.json();
      },
    },
  });
  const { data: promoData } = useActiveCoupons();
  const activeCoupons = promoData?.coupons ?? [];

  const moq = product?.is_b2b ? (product?.moq ?? 1) : 1;
  useEffect(() => {
    if (product?.is_b2b && product?.moq) {
      setQuantity(product.moq);
    }
  }, [product?.id, product?.is_b2b, product?.moq]);

  const addToCartMutation = useAddToCart();
  const addToWishlistMutation = useAddToWishlist();

  const handleAddToCart = () => {
    if (!user) {
      toast({ title: t("login_to_add") });
      return;
    }
    addToCartMutation.mutate({ data: { product_id: id, quantity } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
        toast({ title: t("added_to_cart") });
      },
      onError: (err) => toast({ title: "Error", description: err.message, variant: "destructive" }),
    });
  };

  const handleBuyNow = () => {
    if (!user) {
      toast({ title: t("login_to_buy") });
      return;
    }
    addToCartMutation.mutate({ data: { product_id: id, quantity } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
        navigate("/cart");
      },
      onError: (err) => toast({ title: "Error", description: err.message, variant: "destructive" }),
    });
  };

  const handleAddToWishlist = () => {
    if (!user) {
      toast({ title: t("login_to_save") });
      return;
    }
    addToWishlistMutation.mutate({ data: { product_id: id } }, {
      onSuccess: () => { setWishlisted(true); toast({ title: t("saved_wishlist") }); },
      onError: (err) => toast({ title: "Error", description: err.message, variant: "destructive" }),
    });
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try { await navigator.share({ title: product?.name ?? "Product", url }); } catch (_) {}
    } else {
      await navigator.clipboard.writeText(url);
      toast({ title: t("link_copied") });
    }
  };

  const handleSubmitReview = useCallback(async () => {
    if (!user) {
      toast({ title: t("sign_in_review") });
      return;
    }
    if (reviewRating === 0) {
      toast({ title: t("select_rating"), variant: "destructive" });
      return;
    }
    setSubmitting(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`/api/products/${id}/reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ rating: reviewRating, title: reviewTitle, body: reviewBody }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error((err as any).error ?? "Failed to submit review");
      }
      toast({ title: t("review_submitted") });
      setReviewRating(0);
      setReviewTitle("");
      setReviewBody("");
      queryClient.invalidateQueries({ queryKey: getGetProductQueryKey(id) });
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  }, [user, id, reviewRating, reviewTitle, reviewBody, toast, queryClient]);

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="grid md:grid-cols-2 gap-12">
          <Skeleton className="aspect-square w-full rounded-xl" />
          <div className="space-y-6">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-6 w-1/4" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) return <div className="container mx-auto px-4 py-12 text-center">{t("product_not_found")}</div>;

  const reviews: Review[] = (product as any).reviews ?? [];
  const variants: Variant[] = (product as any).variants ?? [];
  const avgRating = reviews.length
    ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
    : product.rating ?? 0;

  const variantPriceAdj = Object.entries(selectedVariants).reduce((sum, [attrName, attrValue]) => {
    const v = variants.find((x) => x.attribute_name === attrName && x.attribute_value === attrValue);
    return sum + (v?.price_modifier ?? 0);
  }, 0);
  const displayPrice = product.price + variantPriceAdj;
  const isBuyer = user?.role === "buyer";
  const alreadyReviewed = reviews.some((r) => r.user_id === user?.id);

  /* Variant-specific image: first selected variant that has one */
  const variantImage = Object.entries(selectedVariants).reduce<string | null>((found, [attrName, attrValue]) => {
    if (found) return found;
    const v = variants.find((x) => x.attribute_name === attrName && x.attribute_value === attrValue);
    return (v as any)?.image_url ?? null;
  }, null);

  /* Build gallery items — variant image first if available */
  const galleryItems: GalleryItem[] = [
    ...(variantImage ? [{ type: "image" as const, src: variantImage }] : []),
    ...(product.images ?? [])
      .filter((src) => src !== variantImage)
      .map((src): GalleryItem => ({ type: "image", src })),
    ...((product as any).video_url ? [{ type: "video" as const, url: (product as any).video_url as string }] : []),
  ];

  return (
    <div className="container mx-auto px-4 py-12 space-y-12">
      {/* ── Main grid ── */}
      <div className="grid md:grid-cols-2 gap-12">
        {/* Gallery — key resets active index when variant image changes */}
        <ProductGallery key={variantImage ?? "default"} items={galleryItems} />

        {/* Info */}
        <div className="flex flex-col">
          {/* Title row + share/wishlist icons */}
          <div className="mb-3">
            <div className="flex items-start justify-between gap-3">
              <h1 className="text-2xl font-bold tracking-tight leading-snug">{product.name}</h1>
              <div className="flex items-center gap-2 shrink-0 mt-0.5">
                <button
                  onClick={handleShare}
                  className="w-9 h-9 rounded-full border border-gray-200 hover:border-gray-400 flex items-center justify-center text-gray-500 hover:text-gray-700 transition-colors"
                  title="Share"
                >
                  <Share2 className="w-4 h-4" />
                </button>
                <button
                  onClick={handleAddToWishlist}
                  disabled={addToWishlistMutation.isPending}
                  className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors ${
                    wishlisted
                      ? "border-red-300 bg-red-50 text-red-500"
                      : "border-gray-200 hover:border-red-300 text-gray-400 hover:text-red-500"
                  }`}
                  title="Save to wishlist"
                >
                  <Heart className={`w-4 h-4 ${wishlisted ? "fill-red-500" : ""}`} />
                </button>
              </div>
            </div>

            {/* Rating summary */}
            {product.review_count != null && product.review_count > 0 && (
              <div className="flex items-center gap-1.5 mt-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className={`w-4 h-4 ${i < Math.round(avgRating) ? "fill-yellow-400 text-yellow-400" : "fill-gray-200 text-gray-200"}`} />
                ))}
                <span className="text-sm font-semibold text-gray-700">{avgRating.toFixed(1)}</span>
                <span className="text-sm text-orange-500 underline cursor-pointer">{t("ratings")} {product.review_count}</span>
              </div>
            )}

            {/* Seller / Brand row */}
            {product.seller && (
              <div className="flex items-center gap-2 mt-3 text-sm text-gray-500">
                <span>{t("brand")}:</span>
                <Link
                  href={`/sellers/${(product.seller as any).id}`}
                  className="text-orange-500 hover:underline font-medium flex items-center gap-1"
                >
                  <Store className="w-3.5 h-3.5" />
                  {(product.seller as any).business_name}
                  {(product.seller as any).verified && <BadgeCheck className="w-3.5 h-3.5 text-blue-500" />}
                </Link>
                <span className="text-gray-300">|</span>
                <Link href={`/sellers/${(product.seller as any).id}`} className="text-orange-500 hover:underline">
                  {t("more_from")} {(product.seller as any).business_name}
                </Link>
              </div>
            )}
          </div>

          {/* Price */}
          <div className="py-3 border-t border-gray-100">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-bold text-orange-500">{format(displayPrice, (product as any).currency ?? "USD")}</span>
              {variantPriceAdj !== 0 && (
                <span className="text-sm text-gray-400 line-through">{format(product.price, (product as any).currency ?? "USD")}</span>
              )}
              {product.compare_price && product.compare_price > product.price && (
                <>
                  {variantPriceAdj === 0 && (
                    <span className="text-lg text-gray-400 line-through">{format(product.compare_price, (product as any).currency ?? "USD")}</span>
                  )}
                  <span className="text-sm font-semibold text-green-600">
                    -{Math.round((1 - product.price / product.compare_price) * 100)}%
                  </span>
                </>
              )}
            </div>
            {(product as any).unit && (
              <span className="text-xs text-gray-400 mt-0.5 block">per {(product as any).unit}</span>
            )}
            {(product as any).affiliate_enabled && (product as any).affiliate_commission_rate != null && (
              <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-green-50 border border-green-200 px-2.5 py-0.5 text-xs font-medium text-green-700" data-testid="badge-affiliate-commission">
                <Percent className="h-3 w-3" />
                {(product as any).affiliate_commission_rate}% affiliate commission available
              </div>
            )}
          </div>

          {/* Description */}
          <div className="py-3 border-t border-gray-100 text-sm text-gray-600 leading-relaxed">
            {product.description || t("no_desc")}
          </div>

          {/* Variants */}
          {variants.length > 0 && (
            <VariantSelector
              variants={variants}
              selected={selectedVariants}
              onChange={setSelectedVariants}
              priceCurrency={(product as any).currency ?? "USD"}
            />
          )}

          {/* Promotions */}
          {activeCoupons.length > 0 && (
            <div className="py-3 border-t border-gray-100">
              <div className="flex items-start gap-4">
                <span className="text-sm text-gray-500 w-24 shrink-0 pt-0.5">{t("promotions")}</span>
                <div className="flex-1">
                  <button
                    onClick={() => setPromoOpen((o) => !o)}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-orange-500 text-white text-xs font-semibold hover:bg-orange-600 transition-colors"
                  >
                    <Tag className="w-3 h-3" />
                    {activeCoupons[0].discount_type === "percentage"
                      ? `${activeCoupons[0].discount_value}% Off`
                      : `$${activeCoupons[0].discount_value} Off`}
                    {activeCoupons[0].min_order_amount ? ` · Min $${activeCoupons[0].min_order_amount}` : ""}
                    {activeCoupons.length > 1 && ` +${activeCoupons.length - 1} more`}
                    <ChevronDown className={`w-3 h-3 transition-transform ${promoOpen ? "rotate-180" : ""}`} />
                  </button>
                  {promoOpen && (
                    <div className="mt-2 space-y-1.5">
                      {activeCoupons.map((c) => (
                        <div key={c.id} className="flex items-center gap-2 text-xs text-gray-600 bg-orange-50 border border-orange-100 rounded-md px-3 py-2">
                          <Tag className="w-3 h-3 text-orange-500 shrink-0" />
                          <span className="font-mono font-bold text-orange-600">{c.code}</span>
                          <span>—</span>
                          <span>
                            {c.discount_type === "percentage" ? `${c.discount_value}% off` : `$${c.discount_value} off`}
                            {c.min_order_amount ? ` on orders over $${c.min_order_amount}` : ""}
                            {c.max_discount ? ` (max $${c.max_discount})` : ""}
                          </span>
                          {c.expires_at && (
                            <span className="ml-auto text-gray-400">Until {new Date(c.expires_at).toLocaleDateString()}</span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Quantity stepper */}
          <div className="py-3 border-t border-gray-100">
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-500 w-24 shrink-0">{t("quantity")}</span>
              <div className="flex items-center border border-gray-300 rounded-md overflow-hidden">
                <button
                  onClick={() => setQuantity((q) => Math.max(moq, q - 1))}
                  className="w-9 h-9 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors border-r border-gray-300"
                  disabled={quantity <= moq}
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-12 text-center text-sm font-semibold text-gray-800 select-none">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => Math.min(product.stock ?? 99, q + 1))}
                  className="w-9 h-9 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors border-l border-gray-300"
                  disabled={quantity >= (product.stock ?? 99)}
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              {product.stock != null && (
                <span className="text-xs text-gray-400">{product.stock} {t("available")}</span>
              )}
              {product.is_b2b && product.moq ? (
                <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                  MOQ: {product.moq}
                </span>
              ) : null}
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="pt-4 border-t border-gray-100 flex gap-3">
            <Button
              onClick={handleBuyNow}
              className="flex-1 h-12 text-base font-semibold bg-cyan-500 hover:bg-cyan-600 text-white border-0"
              disabled={addToCartMutation.isPending}
            >
              {t("buy_now")}
            </Button>
            <Button
              onClick={handleAddToCart}
              className="flex-1 h-12 text-base font-semibold bg-orange-500 hover:bg-orange-600 text-white border-0"
              disabled={addToCartMutation.isPending}
            >
              {addToCartMutation.isPending ? t("adding") : t("add_to_cart")}
            </Button>
          </div>
        </div>
      </div>

      {/* ── Reviews section ── */}
      <div className="border-t border-gray-100 pt-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-900">{t("reviews")}</h2>
            <p className="text-sm text-gray-400 mt-0.5">
              {reviews.length === 0 ? t("be_first") : `${reviews.length} ${t("ratings")}`}
            </p>
          </div>
          {reviews.length > 0 && (
            <div className="flex items-center gap-2 bg-orange-50 px-4 py-2 rounded-xl">
              <span className="text-2xl font-bold text-gray-900">{avgRating.toFixed(1)}</span>
              <div>
                <div className="flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${i < Math.round(avgRating) ? "fill-yellow-400 text-yellow-400" : "fill-gray-200 text-gray-200"}`}
                    />
                  ))}
                </div>
                <p className="text-xs text-gray-400 mt-0.5">{reviews.length} {t("ratings")}</p>
              </div>
            </div>
          )}
        </div>

        <div className="grid lg:grid-cols-2 gap-10">
          {/* Review list */}
          <div className="space-y-4">
            {reviews.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 border border-dashed border-gray-200 rounded-xl text-gray-400">
                <ThumbsUp className="w-10 h-10 mb-3 opacity-30" />
                <p className="text-sm">{t("no_reviews")}</p>
              </div>
            ) : (
              reviews.map((r) => <ReviewCard key={r.id} review={r} />)
            )}
          </div>

          {/* Write a review */}
          <div>
            {!user ? (
              <div className="bg-gray-50 rounded-xl p-6 text-center border border-gray-100">
                <p className="text-gray-600 mb-3 text-sm">{t("sign_in_review")}</p>
                <Link
                  href="/login"
                  className="inline-flex items-center px-5 py-2 rounded-lg bg-orange-500 text-white text-sm font-semibold hover:bg-orange-600 transition-colors"
                >
                  {t("login_review")}
                </Link>
              </div>
            ) : !isBuyer ? (
              <div className="bg-gray-50 rounded-xl p-6 text-center border border-gray-100">
                <p className="text-sm text-gray-500">{t("buyers_only_review")}</p>
              </div>
            ) : alreadyReviewed ? (
              <div className="bg-green-50 rounded-xl p-6 text-center border border-green-100">
                <p className="text-sm text-green-700 font-medium">✓ {t("already_reviewed")}</p>
              </div>
            ) : (
              <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
                <h3 className="text-base font-bold text-gray-900 mb-5">{t("write_review")}</h3>

                {/* Star picker */}
                <div className="mb-5">
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                    {t("your_rating")} *
                  </label>
                  <StarPicker value={reviewRating} onChange={setReviewRating} />
                  {reviewRating > 0 && (
                    <p className="text-xs text-gray-400 mt-1">
                      {["", t("poor"), t("fair"), t("good_rating"), t("very_good"), t("excellent")][reviewRating]}
                    </p>
                  )}
                </div>

                {/* Title */}
                <div className="mb-4">
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                    {t("review_title")}
                  </label>
                  <input
                    type="text"
                    placeholder={t("review_title_ph")}
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
                    maxLength={100}
                    className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300 focus:border-transparent placeholder:text-gray-300"
                  />
                </div>

                {/* Body */}
                <div className="mb-5">
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                    {t("your_review")}
                  </label>
                  <textarea
                    rows={4}
                    placeholder={t("review_body_ph")}
                    value={reviewBody}
                    onChange={(e) => setReviewBody(e.target.value)}
                    maxLength={1000}
                    className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-orange-300 focus:border-transparent placeholder:text-gray-300"
                  />
                  <p className="text-right text-xs text-gray-300 mt-0.5">{reviewBody.length}/1000</p>
                </div>

                <button
                  onClick={handleSubmitReview}
                  disabled={submitting || reviewRating === 0}
                  className="w-full flex items-center justify-center gap-2 h-11 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send className="w-4 h-4" />
                  {submitting ? t("submitting") : t("submit_review")}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
