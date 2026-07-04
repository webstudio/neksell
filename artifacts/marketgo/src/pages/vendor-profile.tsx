import { useRef, useState } from "react";
import { useParams, Link } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  useGetSeller,
  useListProducts,
  useListCategories,
  useUpdateSeller,
  getGetSellerQueryKey,
  useGetB2bStatusBySeller,
  getGetB2bStatusBySellerQueryKey,
} from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { ProductCard } from "@/components/product-card";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import {
  Star,
  ShoppingBag,
  Package,
  BadgeCheck,
  Globe,
  Calendar,
  DollarSign,
  TrendingUp,
  Wallet,
  X,
  Camera,
  ImagePlus,
  Loader2,
  Building2,
} from "lucide-react";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

async function apiFetch<T>(url: string, options?: RequestInit): Promise<T> {
  const token = localStorage.getItem("token");
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options?.headers ?? {}),
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as any).error ?? res.statusText);
  }
  return res.json();
}

async function uploadImage(file: File): Promise<string> {
  const token = localStorage.getItem("token");
  const form = new FormData();
  form.append("image", file);
  const res = await fetch(`${BASE}/api/upload/image`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: form,
  });
  if (!res.ok) throw new Error("Upload failed");
  const data = await res.json();
  return data.url as string;
}

function Stars({ rating, size = "sm" }: { rating: number; size?: "sm" | "lg" }) {
  const cls = size === "lg" ? "w-5 h-5" : "w-3.5 h-3.5";
  return (
    <span className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`${cls} ${
            i <= Math.round(rating)
              ? "fill-yellow-400 text-yellow-400"
              : "fill-gray-200 text-gray-200"
          }`}
        />
      ))}
    </span>
  );
}

function RateSellerModal({ sellerId, onClose }: { sellerId: number; onClose: () => void }) {
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const submit = useMutation({
    mutationFn: () =>
      apiFetch<{ ok: boolean }>(`${BASE}/api/sellers/${sellerId}/reviews`, {
        method: "POST",
        body: JSON.stringify({ rating, comment }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/sellers/${sellerId}/reviews`] });
      queryClient.invalidateQueries({ queryKey: getGetSellerQueryKey(sellerId) });
      toast({ title: "Review submitted — thank you!" });
      onClose();
    },
    onError: (err: Error) => {
      toast({ title: err.message ?? "Failed to submit review", variant: "destructive" });
    },
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
        <div className="flex justify-between items-start mb-5">
          <h3 className="text-lg font-bold text-gray-900">Rate this Seller</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex justify-center gap-2 mb-5">
          {[1, 2, 3, 4, 5].map((i) => (
            <button
              key={i}
              onClick={() => setRating(i)}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(0)}
              className="transition-transform hover:scale-110"
            >
              <Star
                className={`w-9 h-9 ${
                  i <= (hovered || rating)
                    ? "fill-yellow-400 text-yellow-400"
                    : "fill-gray-200 text-gray-200"
                }`}
              />
            </button>
          ))}
        </div>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Share your experience with this seller (optional)"
          rows={3}
          className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300 resize-none mb-4"
        />
        <button
          onClick={() => submit.mutate()}
          disabled={rating === 0 || submit.isPending}
          className="w-full h-11 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-xl text-sm transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {submit.isPending ? "Submitting…" : "Submit Review"}
        </button>
      </div>
    </div>
  );
}

function EarningCard({
  icon: Icon,
  label,
  value,
  accent,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  accent: "green" | "orange" | "amber" | "blue";
}) {
  const colors = {
    green: "bg-emerald-50 text-emerald-500",
    orange: "bg-orange-50 text-orange-500",
    amber: "bg-amber-50 text-amber-500",
    blue: "bg-blue-50 text-blue-500",
  };
  return (
    <div className="flex items-center gap-3 bg-gray-50 rounded-xl p-4">
      <div className={`p-2 rounded-xl ${colors[accent]}`}>
        <Icon className="w-4 h-4" />
      </div>
      <div>
        <p className="text-xs text-gray-400 font-medium">{label}</p>
        <p className="text-base font-bold text-gray-800">{value}</p>
      </div>
    </div>
  );
}

export default function VendorProfile() {
  const params = useParams<{ id: string }>();
  const sellerId = parseInt(params.id, 10);
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showRateModal, setShowRateModal] = useState(false);
  const [coverUploading, setCoverUploading] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const { data: seller, isLoading: sellerLoading } = useGetSeller(sellerId, {
    query: { queryKey: getGetSellerQueryKey(sellerId), enabled: !isNaN(sellerId) },
  });

  const { data: productsData, isLoading: productsLoading } = useListProducts({
    seller_id: sellerId,
    limit: 12,
    sort: "popular",
  });

  const { data: categories } = useListCategories({});

  const { data: b2bStatus } = useGetB2bStatusBySeller(sellerId, {
    query: {
      queryKey: getGetB2bStatusBySellerQueryKey(sellerId),
      enabled: !isNaN(sellerId),
      staleTime: 60_000,
    },
  });
  const isB2bVendor = b2bStatus?.is_b2b === true;

  const { data: reviews, isLoading: reviewsLoading } = useQuery({
    queryKey: [`/api/sellers/${sellerId}/reviews`],
    queryFn: () => apiFetch<any[]>(`${BASE}/api/sellers/${sellerId}/reviews`),
    enabled: !isNaN(sellerId),
  });

  const isOwnProfile = !!user && !!seller && seller.user_id === user.id;

  const { data: earnings } = useQuery({
    queryKey: [`/api/sellers/${sellerId}/earnings`],
    queryFn: () => apiFetch<any>(`${BASE}/api/sellers/${sellerId}/earnings`),
    enabled: isOwnProfile,
  });

  const updateSeller = useUpdateSeller({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetSellerQueryKey(sellerId) });
      },
      onError: (err: Error) => {
        toast({ title: err.message ?? "Update failed", variant: "destructive" });
      },
    },
  });

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !seller) return;
    setCoverUploading(true);
    try {
      const url = await uploadImage(file);
      await updateSeller.mutateAsync({ id: sellerId, data: { banner_url: url } });
      toast({ title: "Cover photo updated!" });
    } catch {
      toast({ title: "Failed to upload cover photo", variant: "destructive" });
    } finally {
      setCoverUploading(false);
      if (coverInputRef.current) coverInputRef.current.value = "";
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !seller) return;
    setAvatarUploading(true);
    try {
      const url = await uploadImage(file);
      await updateSeller.mutateAsync({ id: sellerId, data: { logo_url: url } });
      toast({ title: "Profile photo updated!" });
    } catch {
      toast({ title: "Failed to upload profile photo", variant: "destructive" });
    } finally {
      setAvatarUploading(false);
      if (avatarInputRef.current) avatarInputRef.current.value = "";
    }
  };

  const categoryMap = new Map<number, string>(categories?.map((c) => [c.id, c.name]) ?? []);
  const products = productsData?.products ?? [];

  if (sellerLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        <Skeleton className="h-52 w-full rounded-2xl" />
        <div className="flex gap-4 px-4">
          <Skeleton className="w-24 h-24 rounded-2xl shrink-0" />
          <div className="space-y-2 flex-1">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-72" />
          </div>
        </div>
      </div>
    );
  }

  if (!seller) {
    return (
      <div className="flex flex-col items-center justify-center py-24 px-4">
        <p className="text-xl font-semibold text-gray-700">Seller not found</p>
        <Link href="/products" className="mt-4 text-orange-500 hover:underline text-sm">
          Browse Products
        </Link>
      </div>
    );
  }

  const isBuyer = user?.role === "buyer";
  const memberSince = seller.joined_at
    ? new Date(seller.joined_at).toLocaleDateString("en-US", { year: "numeric", month: "long" })
    : "Unknown";
  const rating = seller.rating ?? 0;
  const reviewCount = seller.review_count ?? 0;

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-8">

      {/* ── Banner + Identity card ── */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">

        {/* Cover photo — avatar sits ON TOP, absolutely positioned */}
        <div className="relative">
          {/* Banner strip */}
          <div className="h-48 sm:h-56 rounded-t-2xl overflow-hidden bg-gradient-to-br from-orange-400 via-amber-400 to-orange-500 relative">
            {seller.banner_url && (
              <img
                src={seller.banner_url}
                alt="Store cover"
                className="w-full h-full object-cover"
              />
            )}
            <div className="absolute inset-0 bg-black/10" />

            {/* Cover upload button — own profile only */}
            {isOwnProfile && (
              <>
                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleCoverUpload}
                />
                <button
                  onClick={() => coverInputRef.current?.click()}
                  disabled={coverUploading}
                  title="Change cover photo (recommended 1500 × 500 px)"
                  className="absolute bottom-3 right-3 flex items-center gap-1.5 px-3 py-1.5 bg-black/50 hover:bg-black/70 text-white text-xs font-medium rounded-lg backdrop-blur-sm transition-colors disabled:opacity-60"
                >
                  {coverUploading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <ImagePlus className="w-3.5 h-3.5" />
                  )}
                  {coverUploading ? "Uploading…" : "Change cover"}
                  <span className="hidden sm:inline text-white/60 ml-0.5">(1500 × 500 px)</span>
                </button>
              </>
            )}
          </div>

          {/* Avatar — centred vertically on the banner bottom edge */}
          <div className="absolute left-6 -bottom-10 z-10">
            <div className="relative w-20 h-20 sm:w-24 sm:h-24">
              <div className="w-full h-full rounded-2xl bg-white border-4 border-white shadow-lg overflow-hidden">
                {seller.logo_url ? (
                  <img
                    src={seller.logo_url}
                    alt={seller.business_name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-orange-100 flex items-center justify-center text-orange-500 font-bold text-3xl">
                    {seller.business_name.charAt(0)}
                  </div>
                )}
              </div>

              {/* Avatar upload button — own profile only */}
              {isOwnProfile && (
                <>
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleAvatarUpload}
                  />
                  <button
                    onClick={() => avatarInputRef.current?.click()}
                    disabled={avatarUploading}
                    title="Change profile photo"
                    className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-orange-500 hover:bg-orange-600 text-white shadow-md flex items-center justify-center transition-colors disabled:opacity-60"
                  >
                    {avatarUploading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Camera className="w-3.5 h-3.5" />
                    )}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Identity — padded top to clear the avatar overhang */}
        <div className="px-6 pb-6 pt-14">
          {/* Name row */}
          <div className="flex items-start justify-between gap-3 flex-wrap mb-1">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl font-bold text-gray-900">{seller.business_name}</h1>
                {seller.verified && <BadgeCheck className="w-5 h-5 text-blue-500 shrink-0" />}
                {isB2bVendor && (
                  <span className="inline-flex items-center gap-1 bg-blue-600 text-white text-xs font-bold px-2.5 py-1 rounded-full shrink-0">
                    <Building2 className="w-3.5 h-3.5" /> B2B Order Only
                  </span>
                )}
              </div>
              {isB2bVendor && (
                <p className="text-xs text-blue-700 bg-blue-50 border border-blue-100 rounded-lg px-2.5 py-1.5 mt-2 inline-flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 shrink-0" />
                  This vendor only accepts B2B (wholesale) orders — single-unit purchases are not available.
                </p>
              )}
              <div className="flex items-center gap-3 mt-1 flex-wrap">
                <Stars rating={rating} />
                <span className="text-sm font-semibold text-gray-700">{rating.toFixed(1)}</span>
                <span className="text-sm text-gray-400">({reviewCount} reviews)</span>
              </div>
            </div>
            {isBuyer && (
              <button
                onClick={() => setShowRateModal(true)}
                className="shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-xl border-2 border-orange-500 text-orange-500 hover:bg-orange-50 text-sm font-semibold transition-colors"
              >
                <Star className="w-4 h-4" />
                Rate Seller
              </button>
            )}
          </div>

          {seller.business_description && (
            <p className="text-sm text-gray-500 mb-4 max-w-2xl mt-2">
              {seller.business_description}
            </p>
          )}

          {/* Quick stats */}
          <div className="flex flex-wrap gap-5 text-sm text-gray-500">
            <span className="flex items-center gap-1.5">
              <Package className="w-4 h-4 text-orange-400" />
              <strong className="text-gray-800">{seller.total_products ?? 0}</strong> products
            </span>
            <span className="flex items-center gap-1.5">
              <ShoppingBag className="w-4 h-4 text-orange-400" />
              <strong className="text-gray-800">{seller.total_sales ?? 0}</strong> sales
            </span>
            {seller.country_code && (
              <span className="flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-orange-400" />
                {seller.country_code}
              </span>
            )}
            <span className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-orange-400" />
              Member since {memberSince}
            </span>
          </div>
        </div>
      </div>

      {/* ── Earnings (own profile only) ── */}
      {isOwnProfile && earnings && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="text-base font-bold text-gray-900 mb-5 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-orange-500" />
            Your Earnings
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
            <EarningCard icon={Wallet} label="Available Balance" value={`$${(earnings.wallet?.available_balance ?? 0).toFixed(2)}`} accent="green" />
            <EarningCard icon={DollarSign} label="Total Earned" value={`$${(earnings.wallet?.total_earned ?? 0).toFixed(2)}`} accent="orange" />
            <EarningCard icon={DollarSign} label="Pending Balance" value={`$${(earnings.wallet?.pending_balance ?? 0).toFixed(2)}`} accent="amber" />
            <EarningCard icon={TrendingUp} label="Gross Revenue" value={`$${(earnings.stats?.gross_revenue ?? 0).toFixed(2)}`} accent="blue" />
          </div>
          <div className="pt-4 border-t border-gray-50 grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-gray-800">{earnings.stats?.total_products ?? 0}</p>
              <p className="text-xs text-gray-400 mt-0.5">Listed Products</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{earnings.stats?.active_products ?? 0}</p>
              <p className="text-xs text-gray-400 mt-0.5">Active Products</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{earnings.stats?.total_units_sold ?? 0}</p>
              <p className="text-xs text-gray-400 mt-0.5">Units Sold</p>
            </div>
          </div>
        </div>
      )}

      {/* ── Products ── */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900">Products by {seller.business_name}</h2>
          <span className="text-sm text-gray-400">{products.length} listed</span>
        </div>
        {productsLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                <Skeleton className="aspect-square w-full" />
                <div className="p-3 space-y-2">
                  <Skeleton className="h-3 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-100 py-16 text-center text-gray-400">
            No products listed yet
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {products.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                categoryName={p.category_id ? categoryMap.get(p.category_id) : undefined}
              />
            ))}
          </div>
        )}
      </div>

      {/* ── Reviews ── */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900">Customer Reviews</h2>
          {reviewCount > 0 && (
            <div className="flex items-center gap-2">
              <Stars rating={rating} />
              <span className="text-sm font-semibold text-gray-700">{rating.toFixed(1)} / 5</span>
              <span className="text-sm text-gray-400">({reviewCount})</span>
            </div>
          )}
        </div>
        {reviewsLoading ? (
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-100 p-4">
                <Skeleton className="h-4 w-32 mb-2" />
                <Skeleton className="h-3 w-3/4" />
              </div>
            ))}
          </div>
        ) : !reviews || reviews.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-100 py-12 text-center">
            <Star className="w-8 h-8 text-gray-200 mx-auto mb-2" />
            <p className="text-gray-400 font-medium">No reviews yet</p>
            {isBuyer && (
              <button
                onClick={() => setShowRateModal(true)}
                className="mt-3 text-sm text-orange-500 hover:underline font-medium"
              >
                Be the first to review
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {reviews.map((r: any) => (
              <div key={r.id} className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-full bg-orange-100 text-orange-600 font-bold text-sm flex items-center justify-center shrink-0">
                    {String(r.user_name ?? "U").charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <p className="text-sm font-semibold text-gray-800">{r.user_name ?? "Anonymous"}</p>
                      <span className="text-xs text-gray-400">
                        {r.created_at
                          ? new Date(r.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
                          : ""}
                      </span>
                    </div>
                    <Stars rating={Number(r.rating)} />
                    {r.comment && <p className="text-sm text-gray-600 mt-1.5">{r.comment}</p>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showRateModal && (
        <RateSellerModal sellerId={sellerId} onClose={() => setShowRateModal(false)} />
      )}
    </div>
  );
}
