import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import {
  useListSellers,
  useListProducts,
  useGetB2bModuleStatus,
  useListB2bVendors,
  getListSellersQueryKey,
  getListProductsQueryKey,
  getGetB2bModuleStatusQueryKey,
  getListB2bVendorsQueryKey,
} from "@workspace/api-client-react";

const BASE_URL = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
import { ProductCard } from "@/components/product-card";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight, Star, BadgeCheck, ShoppingBag, Package, ChevronLeft, ChevronRight, BookOpen, Calendar, User, Building2 } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { useState, useEffect, useRef, useCallback } from "react";

/* ─── Seller card ────────────────────────────────────────────── */
function SellerCard({ seller }: { seller: any }) {
  const rating = Number(seller.rating ?? 0);
  const name   = seller.business_name ?? "Seller";
  return (
    <Link
      href={`/sellers/${seller.id}`}
      className="group block bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg hover:border-orange-200 transition-all overflow-hidden h-full"
    >
      {/* Banner */}
      <div className="relative h-24 bg-gradient-to-br from-orange-400 to-orange-600 overflow-hidden">
        {seller.banner_url && (
          <img src={seller.banner_url} alt="" className="w-full h-full object-cover" />
        )}
        {seller.is_featured && (
          <div className="absolute top-2 right-2 bg-amber-400 text-amber-900 text-[9px] font-bold px-1.5 py-0.5 rounded-full flex items-center gap-1">
            <Star className="w-2.5 h-2.5 fill-amber-900" /> TOP
          </div>
        )}
      </div>

      <div className="px-4 pb-4">
        {/* Avatar overlapping banner */}
        <div className="-mt-7 mb-2 flex items-end justify-between relative z-10">
          <div className="w-14 h-14 rounded-xl border-2 border-white shadow overflow-hidden bg-orange-50 shrink-0">
            {seller.logo_url
              ? <img src={seller.logo_url} alt={name} className="w-full h-full object-cover" />
              : <div className="w-full h-full flex items-center justify-center text-xl font-extrabold text-orange-500">{name.charAt(0)}</div>
            }
          </div>
          {seller.verified && <BadgeCheck className="w-4 h-4 text-blue-500 mb-0.5" />}
        </div>

        <p className="text-sm font-bold text-gray-800 group-hover:text-orange-500 transition-colors truncate">
          {name}
        </p>

        {/* Stars */}
        <div className="flex items-center gap-0.5 my-1.5">
          {[1,2,3,4,5].map((i) => (
            <Star key={i} className={`w-3 h-3 ${i <= Math.round(rating) ? "fill-yellow-400 text-yellow-400" : "fill-gray-200 text-gray-200"}`} />
          ))}
          <span className="text-[11px] font-semibold text-gray-500 ml-0.5">{rating.toFixed(1)}</span>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-3 text-[11px] text-gray-400">
          <span className="flex items-center gap-0.5"><Package className="w-3 h-3" />{seller.total_products ?? 0}</span>
          <span className="flex items-center gap-0.5"><ShoppingBag className="w-3 h-3" />{(seller.total_sales ?? 0).toLocaleString()}</span>
        </div>
      </div>
    </Link>
  );
}

/* ─── Seller carousel ────────────────────────────────────────── */
const SELLER_PER_VIEW = { mobile: 2, tablet: 3, desktop: 5 };

function SellerCarousel({ sellers, isLoading }: { sellers: any[]; isLoading: boolean }) {
  const [index, setIndex]   = useState(0);
  const [paused, setPaused] = useState(false);
  const [perView, setPerView] = useState(SELLER_PER_VIEW.desktop);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      setPerView(w < 640 ? SELLER_PER_VIEW.mobile : w < 1024 ? SELLER_PER_VIEW.tablet : SELLER_PER_VIEW.desktop);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const total    = sellers.length;
  const maxIndex = Math.max(0, total - perView);

  const prev = useCallback(() => setIndex((i) => (i <= 0 ? maxIndex : i - 1)), [maxIndex]);
  const next = useCallback(() => setIndex((i) => (i >= maxIndex ? 0 : i + 1)), [maxIndex]);

  useEffect(() => { setIndex(0); }, [total, perView]);

  useEffect(() => {
    if (paused || total === 0) return;
    timerRef.current = setInterval(next, AUTO_INTERVAL);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [paused, next, total]);

  if (isLoading) {
    return (
      <div className="flex gap-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex-1 bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <Skeleton className="h-24 w-full rounded-none" />
            <div className="p-4 space-y-2">
              <Skeleton className="w-12 h-12 rounded-xl -mt-6 mb-3" />
              <Skeleton className="h-3.5 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
              <Skeleton className="h-3 w-2/3" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (total === 0) return null;

  const dotCount  = Math.ceil(total / perView);
  const activeDot = Math.floor(index / perView);

  return (
    <div
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Viewport */}
      <div className="overflow-hidden rounded-2xl">
        <div
          className="flex gap-4 transition-transform duration-500 ease-in-out"
          style={{ transform: `translateX(calc(-${index} * (100% / ${perView} + 1rem / ${perView} * (${perView} - 1) / ${perView})))` }}
        >
          {sellers.map((s) => (
            <div
              key={s.id}
              className="shrink-0"
              style={{ width: `calc(${100 / perView}% - ${((perView - 1) / perView) * 16}px)` }}
            >
              <SellerCard seller={s} />
            </div>
          ))}
        </div>
      </div>

      {/* Prev / Next */}
      {total > perView && (
        <>
          <button
            onClick={prev}
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 z-10 w-9 h-9 rounded-full bg-white border border-gray-200 shadow-md flex items-center justify-center text-gray-600 hover:bg-orange-500 hover:text-white hover:border-orange-500 transition-all"
            aria-label="Previous"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={next}
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 z-10 w-9 h-9 rounded-full bg-white border border-gray-200 shadow-md flex items-center justify-center text-gray-600 hover:bg-orange-500 hover:text-white hover:border-orange-500 transition-all"
            aria-label="Next"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </>
      )}

      {/* Dots */}
      {dotCount > 1 && (
        <div className="flex items-center justify-center gap-2 mt-5">
          {Array.from({ length: dotCount }).map((_, i) => (
            <button
              key={i}
              onClick={() => setIndex(i * perView)}
              className={`rounded-full transition-all duration-300 ${
                i === activeDot ? "w-6 h-2 bg-orange-500" : "w-2 h-2 bg-gray-200 hover:bg-gray-300"
              }`}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── B2B vendor card ────────────────────────────────────────── */
function B2bVendorCard({ vendor }: { vendor: any }) {
  const name = vendor.company_name ?? "Vendor";
  return (
    <Link
      href={`/b2b-vendors/${vendor.id}`}
      className="group block bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg hover:border-blue-200 transition-all overflow-hidden h-full"
    >
      <div className="relative h-24 bg-gradient-to-br from-blue-500 to-indigo-600 overflow-hidden">
        {vendor.banner_url && (
          <img src={vendor.banner_url} alt="" className="w-full h-full object-cover" />
        )}
        <div className="absolute top-2 right-2 bg-white/90 text-blue-700 text-[9px] font-bold px-1.5 py-0.5 rounded-full flex items-center gap-1">
          <BadgeCheck className="w-2.5 h-2.5" /> B2B
        </div>
      </div>
      <div className="px-4 pb-4">
        <div className="-mt-7 mb-2 flex items-end justify-between relative z-10">
          <div className="w-14 h-14 rounded-xl border-2 border-white shadow overflow-hidden bg-blue-50 shrink-0 flex items-center justify-center">
            {vendor.logo_url ? (
              <img src={vendor.logo_url} alt={name} className="w-full h-full object-cover" />
            ) : (
              <Building2 className="w-6 h-6 text-blue-400" />
            )}
          </div>
        </div>
        <h3 className="font-semibold text-gray-800 text-sm group-hover:text-blue-600 transition-colors truncate">{name}</h3>
        {vendor.industry && <p className="text-xs text-gray-400 mt-0.5 truncate">{vendor.industry}</p>}
      </div>
    </Link>
  );
}

function B2bVendorCarousel({ vendors, isLoading }: { vendors: any[]; isLoading: boolean }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [perView, setPerView] = useState(SELLER_PER_VIEW.desktop);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      setPerView(w < 640 ? SELLER_PER_VIEW.mobile : w < 1024 ? SELLER_PER_VIEW.tablet : SELLER_PER_VIEW.desktop);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const total = vendors.length;
  const maxIndex = Math.max(0, total - perView);

  const prev = useCallback(() => setIndex((i) => (i <= 0 ? maxIndex : i - 1)), [maxIndex]);
  const next = useCallback(() => setIndex((i) => (i >= maxIndex ? 0 : i + 1)), [maxIndex]);

  useEffect(() => { setIndex(0); }, [total, perView]);

  useEffect(() => {
    if (paused || total === 0) return;
    timerRef.current = setInterval(next, AUTO_INTERVAL);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [paused, next, total]);

  if (isLoading) {
    return (
      <div className="flex gap-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex-1 bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <Skeleton className="h-24 w-full rounded-none" />
            <div className="p-4 space-y-2">
              <Skeleton className="w-12 h-12 rounded-xl -mt-6 mb-3" />
              <Skeleton className="h-3.5 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (total === 0) return null;

  const dotCount = Math.ceil(total / perView);
  const activeDot = Math.floor(index / perView);

  return (
    <div
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="overflow-hidden rounded-2xl">
        <div
          className="flex gap-4 transition-transform duration-500 ease-in-out"
          style={{ transform: `translateX(calc(-${index} * (100% / ${perView} + 1rem / ${perView} * (${perView} - 1) / ${perView})))` }}
        >
          {vendors.map((v) => (
            <div
              key={v.id}
              className="shrink-0"
              style={{ width: `calc(${100 / perView}% - ${((perView - 1) / perView) * 16}px)` }}
            >
              <B2bVendorCard vendor={v} />
            </div>
          ))}
        </div>
      </div>

      {total > perView && (
        <>
          <button
            onClick={prev}
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 z-10 w-9 h-9 rounded-full bg-white border border-gray-200 shadow-md flex items-center justify-center text-gray-600 hover:bg-blue-500 hover:text-white hover:border-blue-500 transition-all"
            aria-label="Previous"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={next}
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 z-10 w-9 h-9 rounded-full bg-white border border-gray-200 shadow-md flex items-center justify-center text-gray-600 hover:bg-blue-500 hover:text-white hover:border-blue-500 transition-all"
            aria-label="Next"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </>
      )}

      {dotCount > 1 && (
        <div className="flex items-center justify-center gap-2 mt-5">
          {Array.from({ length: dotCount }).map((_, i) => (
            <button
              key={i}
              onClick={() => setIndex(i * perView)}
              className={`rounded-full transition-all duration-300 ${
                i === activeDot ? "w-6 h-2 bg-blue-500" : "w-2 h-2 bg-gray-200 hover:bg-gray-300"
              }`}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── Blog post card ─────────────────────────────────────────── */
type BlogPost = { id: number; slug: string; title: string; excerpt: string | null; cover_image: string | null; author_name: string | null; published_at: string | null };

function BlogCard({ post }: { post: BlogPost }) {
  const { t } = useI18n();
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group flex flex-col bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:border-orange-200 overflow-hidden transition-all h-full"
    >
      {post.cover_image ? (
        <div className="aspect-[16/9] overflow-hidden shrink-0">
          <img src={post.cover_image} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        </div>
      ) : (
        <div className="aspect-[16/9] bg-gradient-to-br from-orange-50 to-amber-50 flex items-center justify-center shrink-0">
          <BookOpen className="w-10 h-10 text-orange-200" />
        </div>
      )}
      <div className="p-5 flex flex-col flex-1">
        <h3 className="font-bold text-gray-800 text-base leading-snug group-hover:text-orange-500 transition-colors line-clamp-2 mb-2">{post.title}</h3>
        {post.excerpt && <p className="text-sm text-gray-500 line-clamp-2 flex-1">{post.excerpt}</p>}
        <div className="flex items-center gap-4 mt-3 text-xs text-gray-400">
          {post.author_name && <span className="flex items-center gap-1"><User className="w-3.5 h-3.5" />{post.author_name}</span>}
          {post.published_at && (
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              {new Date(post.published_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
            </span>
          )}
        </div>
        <div className="mt-3 flex items-center gap-1 text-sm font-medium text-orange-500 group-hover:gap-2 transition-all">
          {t("blog_read_more")} <ArrowRight className="w-3.5 h-3.5" />
        </div>
      </div>
    </Link>
  );
}

/* ─── Blog carousel ───────────────────────────────────────────── */
const BLOG_PER_VIEW = { mobile: 1, tablet: 2, desktop: 4 };

function BlogCarousel({ posts, isLoading }: { posts: BlogPost[]; isLoading: boolean }) {
  const [index, setIndex]   = useState(0);
  const [paused, setPaused] = useState(false);
  const [perView, setPerView] = useState(BLOG_PER_VIEW.desktop);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      setPerView(w < 640 ? BLOG_PER_VIEW.mobile : w < 1024 ? BLOG_PER_VIEW.tablet : BLOG_PER_VIEW.desktop);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const total    = posts.length;
  const maxIndex = Math.max(0, total - perView);

  const prev = useCallback(() => setIndex((i) => (i <= 0 ? maxIndex : i - 1)), [maxIndex]);
  const next = useCallback(() => setIndex((i) => (i >= maxIndex ? 0 : i + 1)), [maxIndex]);

  useEffect(() => { setIndex(0); }, [total, perView]);

  useEffect(() => {
    if (paused || total === 0) return;
    timerRef.current = setInterval(next, AUTO_INTERVAL);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [paused, next, total]);

  if (isLoading) {
    return (
      <div className="flex gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex-1 bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <Skeleton className="aspect-[16/9] w-full rounded-none" />
            <div className="p-5 space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2 mt-3" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (total === 0) return null;

  const dotCount  = Math.ceil(total / perView);
  const activeDot = Math.floor(index / perView);

  return (
    <div
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="overflow-hidden rounded-2xl">
        <div
          className="flex gap-4 transition-transform duration-500 ease-in-out"
          style={{ transform: `translateX(calc(-${index} * (100% / ${perView} + 1rem / ${perView} * (${perView} - 1) / ${perView})))` }}
        >
          {posts.map((p) => (
            <div
              key={p.id}
              className="shrink-0"
              style={{ width: `calc(${100 / perView}% - ${((perView - 1) / perView) * 16}px)` }}
            >
              <BlogCard post={p} />
            </div>
          ))}
        </div>
      </div>

      {total > perView && (
        <>
          <button
            onClick={prev}
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 z-10 w-9 h-9 rounded-full bg-white border border-gray-200 shadow-md flex items-center justify-center text-gray-600 hover:bg-orange-500 hover:text-white hover:border-orange-500 transition-all"
            aria-label="Previous"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={next}
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 z-10 w-9 h-9 rounded-full bg-white border border-gray-200 shadow-md flex items-center justify-center text-gray-600 hover:bg-orange-500 hover:text-white hover:border-orange-500 transition-all"
            aria-label="Next"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </>
      )}

      {dotCount > 1 && (
        <div className="flex items-center justify-center gap-2 mt-5">
          {Array.from({ length: dotCount }).map((_, i) => (
            <button
              key={i}
              onClick={() => setIndex(i * perView)}
              className={`rounded-full transition-all duration-300 ${
                i === activeDot ? "w-6 h-2 bg-orange-500" : "w-2 h-2 bg-gray-200 hover:bg-gray-300"
              }`}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── Category icon map (keyed by slug) ─────────────────────── */
const CATEGORY_ICONS: Record<string, { emoji: string; bg: string; text: string }> = {
  "electronics":    { emoji: "💻", bg: "from-blue-100 to-blue-200",   text: "text-blue-600" },
  "fashion":        { emoji: "👗", bg: "from-pink-100 to-pink-200",   text: "text-pink-600" },
  "home-garden":    { emoji: "🏠", bg: "from-green-100 to-green-200", text: "text-green-600" },
  "sports-outdoors":{ emoji: "⚽", bg: "from-lime-100 to-lime-200",   text: "text-lime-700" },
  "beauty-health":  { emoji: "💄", bg: "from-rose-100 to-rose-200",   text: "text-rose-600" },
  "toys-games":     { emoji: "🎮", bg: "from-purple-100 to-purple-200",text: "text-purple-600" },
  "food-grocery":   { emoji: "🛒", bg: "from-amber-100 to-amber-200", text: "text-amber-700" },
  "books":          { emoji: "📚", bg: "from-yellow-100 to-yellow-200",text: "text-yellow-700" },
  "mobile-phones":  { emoji: "📱", bg: "from-sky-100 to-sky-200",     text: "text-sky-600" },
  "computers":      { emoji: "🖥️", bg: "from-indigo-100 to-indigo-200",text: "text-indigo-600" },
  "cameras":        { emoji: "📷", bg: "from-slate-100 to-slate-200", text: "text-slate-600" },
  "automotive":     { emoji: "🚗", bg: "from-orange-100 to-orange-200",text: "text-orange-600" },
  "jewelry":        { emoji: "💍", bg: "from-fuchsia-100 to-fuchsia-200",text: "text-fuchsia-600" },
  "office-supplies":{ emoji: "📎", bg: "from-teal-100 to-teal-200",   text: "text-teal-600" },
};

/* ─── Category Carousel ──────────────────────────────────────── */
const CAT_PER_VIEW = { mobile: 3, tablet: 5, desktop: 7 };

function CategoryCarousel({ categories }: { categories: any[] }) {
  const [index, setIndex]   = useState(0);
  const [paused, setPaused] = useState(false);
  const [perView, setPerView] = useState(CAT_PER_VIEW.desktop);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      setPerView(w < 640 ? CAT_PER_VIEW.mobile : w < 1024 ? CAT_PER_VIEW.tablet : CAT_PER_VIEW.desktop);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const total    = categories.length;
  const maxIndex = Math.max(0, total - perView);
  const prev = useCallback(() => setIndex((i) => (i <= 0 ? maxIndex : i - 1)), [maxIndex]);
  const next = useCallback(() => setIndex((i) => (i >= maxIndex ? 0 : i + 1)), [maxIndex]);
  useEffect(() => { setIndex(0); }, [total, perView]);
  useEffect(() => {
    if (paused || total === 0) return;
    timerRef.current = setInterval(next, AUTO_INTERVAL);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [paused, next, total]);

  if (total === 0) return null;

  const dotCount  = Math.ceil(total / perView);
  const activeDot = Math.floor(index / perView);

  return (
    <div
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="overflow-hidden">
        <div
          className="flex gap-4 transition-transform duration-500 ease-in-out"
          style={{ transform: `translateX(calc(-${index} * (100% / ${perView} + 1rem / ${perView} * (${perView} - 1) / ${perView})))` }}
        >
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="shrink-0"
              style={{ width: `calc(${100 / perView}% - ${((perView - 1) / perView) * 16}px)` }}
            >
              <Link
                href={`/products?category=${cat.id}`}
                className="group flex flex-col items-center gap-2"
              >
                <div className={`w-full aspect-square rounded-2xl bg-gradient-to-br ${CATEGORY_ICONS[cat.slug]?.bg ?? "from-orange-50 to-orange-100"} group-hover:brightness-95 transition-all flex items-center justify-center overflow-hidden border border-white/60 shadow-sm`}>
                  {cat.image_url ? (
                    <img src={cat.image_url} alt={cat.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-4xl drop-shadow-sm">{CATEGORY_ICONS[cat.slug]?.emoji ?? "🛍️"}</span>
                  )}
                </div>
                <span className="text-xs text-gray-600 font-medium text-center leading-tight group-hover:text-orange-500 transition-colors">
                  {cat.name}
                </span>
              </Link>
            </div>
          ))}
        </div>
      </div>

      {total > perView && (
        <>
          <button
            onClick={prev}
            className="absolute left-0 top-[40%] -translate-y-1/2 -translate-x-4 z-10 w-8 h-8 rounded-full bg-white border border-gray-200 shadow-md flex items-center justify-center text-gray-600 hover:bg-orange-500 hover:text-white hover:border-orange-500 transition-all"
            aria-label="Previous"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={next}
            className="absolute right-0 top-[40%] -translate-y-1/2 translate-x-4 z-10 w-8 h-8 rounded-full bg-white border border-gray-200 shadow-md flex items-center justify-center text-gray-600 hover:bg-orange-500 hover:text-white hover:border-orange-500 transition-all"
            aria-label="Next"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </>
      )}

      {dotCount > 1 && (
        <div className="flex items-center justify-center gap-2 mt-4">
          {Array.from({ length: dotCount }).map((_, i) => (
            <button
              key={i}
              onClick={() => setIndex(i * perView)}
              className={`rounded-full transition-all duration-300 ${
                i === activeDot ? "w-6 h-2 bg-orange-500" : "w-2 h-2 bg-gray-200 hover:bg-gray-300"
              }`}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── Featured Carousel ─────────────────────────────────────── */
const CARDS_PER_VIEW = { mobile: 2, tablet: 3, desktop: 4 };
const AUTO_INTERVAL = 4000;

function FeaturedCarousel({
  products,
  categoryMap,
  isLoading,
}: {
  products: any[];
  categoryMap: Map<number, string>;
  isLoading: boolean;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [perView, setPerView] = useState(CARDS_PER_VIEW.desktop);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  /* Responsive perView */
  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      setPerView(w < 640 ? CARDS_PER_VIEW.mobile : w < 1024 ? CARDS_PER_VIEW.tablet : CARDS_PER_VIEW.desktop);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const total = products.length;
  const maxIndex = Math.max(0, total - perView);

  const prev = useCallback(() => setIndex((i) => (i <= 0 ? maxIndex : i - 1)), [maxIndex]);
  const next = useCallback(() => setIndex((i) => (i >= maxIndex ? 0 : i + 1)), [maxIndex]);

  /* Reset index when products load or window resizes */
  useEffect(() => { setIndex(0); }, [total, perView]);

  /* Auto-advance */
  useEffect(() => {
    if (paused || total === 0) return;
    timerRef.current = setInterval(next, AUTO_INTERVAL);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [paused, next, total]);

  if (isLoading) {
    return (
      <div className="flex gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex-1 bg-white rounded-xl overflow-hidden border border-gray-100">
            <Skeleton className="aspect-[3/3.5] w-full rounded-none" />
            <div className="p-3 space-y-2">
              <Skeleton className="h-3 w-2/3" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-5 w-1/3" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (total === 0) return null;

  const dotCount = Math.ceil(total / perView);
  const activeDot = Math.floor(index / perView);

  return (
    <div
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Viewport */}
      <div className="overflow-hidden rounded-xl">
        <div
          className="flex gap-4 transition-transform duration-500 ease-in-out"
          style={{ transform: `translateX(calc(-${index} * (100% / ${perView} + 1rem / ${perView} * (${perView} - 1) / ${perView})))` }}
        >
          {products.map((product) => (
            <div
              key={product.id}
              className="shrink-0"
              style={{ width: `calc(${100 / perView}% - ${((perView - 1) / perView) * 16}px)` }}
            >
              <ProductCard
                product={product}
                categoryName={product.category_id ? categoryMap.get(product.category_id) : undefined}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Prev / Next arrows */}
      {total > perView && (
        <>
          <button
            onClick={prev}
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 z-10 w-9 h-9 rounded-full bg-white border border-gray-200 shadow-md flex items-center justify-center text-gray-600 hover:bg-orange-500 hover:text-white hover:border-orange-500 transition-all"
            aria-label="Previous"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={next}
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 z-10 w-9 h-9 rounded-full bg-white border border-gray-200 shadow-md flex items-center justify-center text-gray-600 hover:bg-orange-500 hover:text-white hover:border-orange-500 transition-all"
            aria-label="Next"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </>
      )}

      {/* Dot indicators */}
      {dotCount > 1 && (
        <div className="flex items-center justify-center gap-2 mt-5">
          {Array.from({ length: dotCount }).map((_, i) => (
            <button
              key={i}
              onClick={() => setIndex(i * perView)}
              className={`rounded-full transition-all duration-300 ${
                i === activeDot
                  ? "w-6 h-2 bg-orange-500"
                  : "w-2 h-2 bg-gray-200 hover:bg-gray-300"
              }`}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── Main page ──────────────────────────────────────────────── */
export default function Home() {
  const { t, lang } = useI18n();
  const langParam = lang !== "en" ? { lang } as any : {};
  const langQ = lang !== "en" ? `?lang=${lang}` : "";
  const { data: featured, isLoading } = useQuery<{ products: any[] }>({
    queryKey: ["featured-products", lang],
    queryFn: () => fetch(`${BASE_URL}/api/products/featured${langQ}`).then((r) => r.json()),
    staleTime: 60_000,
  });
  const { data: categories } = useQuery<any[]>({
    queryKey: ["categories", lang],
    queryFn: () => fetch(`${BASE_URL}/api/categories${langQ}`).then((r) => r.json()),
    staleTime: 60_000,
  });
  const { data: sellersData, isLoading: sellersLoading } = useListSellers(
    { limit: 20 },
    { query: { staleTime: 60_000, queryKey: getListSellersQueryKey({ limit: 20 }) } }
  );
  const { data: blogData, isLoading: blogLoading } = useQuery<{ posts: BlogPost[] }>({
    queryKey: ["blog-home", lang],
    queryFn: () => fetch(`/api/blog?limit=4${lang !== "en" ? `&lang=${lang}` : ""}`).then((r) => r.json()),
    staleTime: 60_000,
  });
  const { data: recentData, isLoading: recentLoading } = useListProducts(
    { limit: 20, sort: "newest", is_b2b: false, ...langParam },
    { query: { staleTime: 60_000, queryKey: [...getListProductsQueryKey({ limit: 20, sort: "newest", is_b2b: false }), lang] } }
  );
  const { data: b2bStatus } = useGetB2bModuleStatus({
    query: { staleTime: 60_000, queryKey: getGetB2bModuleStatusQueryKey() },
  });
  const b2bEnabled = b2bStatus?.enabled ?? false;
  const { data: b2bVendorsData, isLoading: b2bVendorsLoading } = useListB2bVendors(
    { limit: 20 },
    { query: { staleTime: 60_000, enabled: b2bEnabled, queryKey: getListB2bVendorsQueryKey({ limit: 20 }) } }
  );
  const { data: b2bProductsData, isLoading: b2bProductsLoading } = useListProducts(
    { limit: 20, is_b2b: true, ...langParam },
    { query: { staleTime: 60_000, enabled: b2bEnabled, queryKey: [...getListProductsQueryKey({ limit: 20, is_b2b: true }), lang] } }
  );

  const categoryMap = new Map<number, string>(
    categories?.map((c) => [c.id, c.name]) ?? []
  );

  const topCategories = (categories ?? []).filter((c) => !c.parent_id).slice(0, 8);
  const topSellers = sellersData?.sellers ?? [];
  const b2bVendors = b2bVendorsData?.vendors ?? [];
  const b2bProducts = b2bProductsData?.products ?? [];

  return (
    <div className="flex flex-col">
      {/* ── Hero ── */}
      <section className="relative bg-gradient-to-br from-orange-500 via-orange-400 to-amber-400 text-white py-20 px-4 overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-white to-transparent" />
        <div className="container mx-auto relative text-center">
          <p className="text-orange-100 text-sm font-medium mb-3 uppercase tracking-widest">
            {t("hero_eyebrow")}
          </p>
          <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight mb-6 leading-tight">
            {t("hero_h1")}
          </h1>
          <p className="text-orange-100 text-lg mb-10 max-w-xl mx-auto">
            {t("hero_desc")}
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 h-12 px-8 rounded-full bg-white text-orange-500 font-bold text-sm hover:bg-orange-50 transition-colors shadow-lg"
            >
              {t("shop_now")} <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/products?featured=true"
              className="inline-flex items-center gap-2 h-12 px-8 rounded-full border-2 border-white/50 text-white font-semibold text-sm hover:bg-white/10 transition-colors"
            >
              {t("nav_featured")}
            </Link>
          </div>
        </div>
      </section>

      {/* ── Categories ── */}
      {topCategories.length > 0 && (
        <section className="container mx-auto px-4 py-10">
          <div className="flex items-center justify-between gap-3 mb-6">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-800">{t("shop_by_cat")}</h2>
            <Link href="/products" className="shrink-0 text-sm text-orange-500 hover:underline font-medium flex items-center gap-1">
              {t("view_all")} <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <CategoryCarousel categories={topCategories} />
        </section>
      )}

      {/* ── Featured Products Carousel ── */}
      <section className="container mx-auto px-4 pb-12 pt-10">
        <div className="flex items-start justify-between gap-3 mb-6">
          <div className="min-w-0">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-800">{t("featured_prod")}</h2>
            <p className="text-sm text-gray-400 mt-1">{t("home_featured_sub")}</p>
          </div>
          <Link href="/products?featured=true" className="shrink-0 mt-1 text-sm text-orange-500 hover:underline font-medium flex items-center gap-1">
            {t("view_all")} <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <FeaturedCarousel
          products={Array.isArray(featured) ? featured : []}
          categoryMap={categoryMap}
          isLoading={isLoading}
        />
      </section>

      {/* ── Recent Products ── */}
      <section className="container mx-auto px-4 pb-12 pt-2">
        <div className="flex items-start justify-between gap-3 mb-6">
          <div className="min-w-0">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-800">{t("home_recent")}</h2>
            <p className="text-sm text-gray-400 mt-1">{t("home_recent_sub")}</p>
          </div>
          <Link href="/products?sort=newest" className="shrink-0 mt-1 text-sm text-orange-500 hover:underline font-medium flex items-center gap-1">
            {t("view_all")} <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recentLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {Array.from({ length: 20 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl overflow-hidden border border-gray-100">
                <Skeleton className="aspect-[3/3.5] w-full rounded-none" />
                <div className="p-3 space-y-2">
                  <Skeleton className="h-3 w-2/3" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-5 w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {(recentData?.products ?? []).map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                categoryName={product.category_id ? categoryMap.get(product.category_id) : undefined}
              />
            ))}
          </div>
        )}
      </section>

      {/* ── B2B Bulk Vendors ── */}
      {b2bEnabled && b2bVendors.length > 0 && (
        <section className="bg-gradient-to-b from-blue-50/60 to-white py-10">
          <div className="container mx-auto px-4">
            <div className="flex items-start justify-between gap-3 mb-8">
              <div className="min-w-0">
                <h2 className="text-xl sm:text-2xl font-bold text-gray-800 flex items-center gap-2">
                  <Building2 className="w-6 h-6 text-blue-500 shrink-0" /> {t("home_b2b_vendors")}
                </h2>
                <p className="text-sm text-gray-400 mt-1">{t("home_b2b_vendors_sub")}</p>
              </div>
              <Link
                href="/b2b-vendors"
                className="shrink-0 mt-1 text-sm text-orange-500 hover:underline font-medium flex items-center gap-1"
              >
                {t("view_all")} <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <B2bVendorCarousel vendors={b2bVendors} isLoading={b2bVendorsLoading} />
          </div>
        </section>
      )}

      {/* ── B2B Bulk Products ── */}
      {b2bEnabled && (b2bProductsLoading || b2bProducts.length > 0) && (
        <section className="bg-gradient-to-b from-blue-50/40 to-white py-10">
          <div className="container mx-auto px-4">
            <div className="flex items-start justify-between gap-3 mb-6">
              <div className="min-w-0">
                <h2 className="text-xl sm:text-2xl font-bold text-gray-800 flex items-center gap-2">
                  <Package className="w-6 h-6 text-blue-500 shrink-0" /> {t("b2b_bulk_title")}
                </h2>
                <p className="text-sm text-gray-400 mt-1">{t("b2b_bulk_desc")}</p>
              </div>
              <Link
                href="/products?is_b2b=true"
                className="shrink-0 mt-1 text-sm text-orange-500 hover:underline font-medium flex items-center gap-1"
              >
                {t("view_all")} <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <FeaturedCarousel
              products={b2bProducts}
              categoryMap={categoryMap}
              isLoading={b2bProductsLoading}
            />
          </div>
        </section>
      )}

      {/* ── Top Best Sellers ── */}
      <section className="bg-gradient-to-b from-orange-50/60 to-white py-10">
        <div className="container mx-auto px-4">
          <div className="flex items-start justify-between gap-3 mb-8">
            <div className="min-w-0">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-800">{t("top_sellers")}</h2>
              <p className="text-sm text-gray-400 mt-1">{t("top_sellers_sub")}</p>
            </div>
            <Link
              href="/sellers"
              className="shrink-0 mt-1 text-sm text-orange-500 hover:underline font-medium flex items-center gap-1"
            >
              {t("view_all")} <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <SellerCarousel sellers={topSellers} isLoading={sellersLoading} />
        </div>
      </section>

      {/* ── Latest Blog Posts ── */}
      {(blogLoading || (blogData?.posts?.length ?? 0) > 0) && (
        <section className="container mx-auto px-4 py-10">
          <div className="flex items-start justify-between gap-3 mb-8">
            <div className="min-w-0">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-800">{t("home_blog")}</h2>
              <p className="text-sm text-gray-400 mt-1">{t("home_blog_sub")}</p>
            </div>
            <Link
              href="/blog"
              className="shrink-0 mt-1 text-sm text-orange-500 hover:underline font-medium flex items-center gap-1"
            >
              {t("view_all")} <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <BlogCarousel posts={blogData?.posts ?? []} isLoading={blogLoading} />
        </section>
      )}

      {/* ── Seller CTA Banner ── */}
      <section className="mx-4 mb-12 rounded-2xl bg-gradient-to-r from-orange-500 via-pink-600 to-purple-700 text-white px-8 py-10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <h3 className="text-2xl font-bold mb-2">{t("start_selling")}</h3>
          <p className="text-gray-300 text-sm max-w-md">{t("seller_cta")}</p>
        </div>
        <Link
          href="/register"
          className="shrink-0 inline-flex items-center gap-2 h-11 px-7 rounded-full bg-orange-500 hover:bg-orange-600 text-white font-semibold text-sm transition-colors"
        >
          {t("become_seller")} <ArrowRight className="w-4 h-4" />
        </Link>
      </section>
    </div>
  );
}
