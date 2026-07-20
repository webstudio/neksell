import { useState } from "react";
import {
  useGetMyAffiliate, useListAffiliateLinks, useListAffiliateEarnings,
  useListAffiliateEarningsByVendor, useCreateAffiliateLink,
  useListAffiliateBanners, useCreateAffiliateBanner,
  useGetAffiliateMarketplace,
  getGetMyAffiliateQueryKey, getListAffiliateLinksQueryKey,
  getListAffiliateEarningsQueryKey, getListAffiliateEarningsByVendorQueryKey,
  getListAffiliateBannersQueryKey, getGetAffiliateMarketplaceQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Link2, DollarSign, MousePointerClick, TrendingUp, LifeBuoy, ChevronRight,
  Store, Percent, Megaphone, Eye, Image as ImageIcon, Copy, ShoppingBag, Star,
} from "lucide-react";
import { Link } from "wouter";

const BANNER_SIZES = ["300x250", "728x90", "160x600", "320x50"] as const;

type Tab = "marketplace" | "links" | "banners" | "earnings";

function BannerCreator({ links }: { links: any[] | undefined }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [linkId, setLinkId] = useState("");
  const [size, setSize] = useState<(typeof BANNER_SIZES)[number]>("300x250");
  const [headline, setHeadline] = useState("");
  const [ctaText, setCtaText] = useState("Shop Now");

  const createBanner = useCreateAffiliateBanner({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListAffiliateBannersQueryKey() });
        toast({ title: "Banner created" });
        setHeadline("");
      },
    },
  });

  return (
    <Card className="mb-8">
      <CardHeader><CardTitle className="text-base flex items-center gap-2"><ImageIcon className="h-4 w-4" /> Create Banner</CardTitle></CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground mb-3">Generate a shareable banner ad for one of your affiliate links to embed on your website or social pages.</p>
        {!links || links.length === 0 ? (
          <p className="text-sm text-muted-foreground">Create an affiliate link first to generate a banner.</p>
        ) : (
          <div className="grid sm:grid-cols-2 gap-3">
            <select
              className="border rounded-md px-3 py-2 text-sm bg-background"
              value={linkId}
              onChange={(e) => setLinkId(e.target.value)}
              data-testid="select-banner-link"
            >
              <option value="">Select a link…</option>
              {links.map((l) => (
                <option key={l.id} value={l.id}>{l.seller_name ? `${l.seller_name} — ` : ""}{l.code}</option>
              ))}
            </select>
            <select
              className="border rounded-md px-3 py-2 text-sm bg-background"
              value={size}
              onChange={(e) => setSize(e.target.value as (typeof BANNER_SIZES)[number])}
              data-testid="select-banner-size"
            >
              {BANNER_SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <Input placeholder="Headline (optional)" value={headline} onChange={(e) => setHeadline(e.target.value)} data-testid="input-banner-headline" />
            <Input placeholder="Button text" value={ctaText} onChange={(e) => setCtaText(e.target.value)} data-testid="input-banner-cta" />
            <Button
              className="sm:col-span-2"
              onClick={() => createBanner.mutate({ data: { link_id: parseInt(linkId, 10), size, headline: headline || undefined, cta_text: ctaText } })}
              disabled={!linkId || createBanner.isPending}
              data-testid="button-create-banner"
            >
              {createBanner.isPending ? "Generating..." : "Generate Banner"}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function MarketplaceTab() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [creatingFor, setCreatingFor] = useState<number | null>(null);
  const [search, setSearch] = useState("");

  const { data: products, isLoading } = useGetAffiliateMarketplace(
    { limit: 48, offset: 0 },
    { query: { queryKey: getGetAffiliateMarketplaceQueryKey({ limit: 48, offset: 0 }) } },
  );

  const createLink = useCreateAffiliateLink({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListAffiliateLinksQueryKey() });
        toast({ title: "Affiliate link created! Go to My Links to copy it." });
        setCreatingFor(null);
      },
      onError: () => {
        toast({ title: "Failed to create link", variant: "destructive" });
        setCreatingFor(null);
      },
    },
  });

  const filtered = products?.filter((p) =>
    !search || p.title.toLowerCase().includes(search.toLowerCase()) ||
    p.seller.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-4 gap-3">
        <p className="text-sm text-muted-foreground">
          Browse products with active affiliate programs. Click <strong>Get Link</strong> to create your unique referral link.
        </p>
        <Input
          placeholder="Search products…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-56"
          data-testid="input-marketplace-search"
        />
      </div>

      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-64 rounded-xl bg-muted animate-pulse" />
          ))}
        </div>
      ) : !filtered || filtered.length === 0 ? (
        <Card className="p-12 text-center">
          <ShoppingBag className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">
            {search ? "No products match your search." : "No products with affiliate programs yet."}
          </p>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((product) => (
            <Card key={product.id} className="overflow-hidden flex flex-col" data-testid={`marketplace-product-${product.id}`}>
              <div className="aspect-square bg-gray-100 relative overflow-hidden">
                {product.thumbnail_url ? (
                  <img src={product.thumbnail_url} alt={product.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-300">
                    <ShoppingBag className="h-12 w-12" />
                  </div>
                )}
                <Badge className="absolute top-2 right-2 bg-green-600 hover:bg-green-600 text-white text-xs font-semibold">
                  <Percent className="h-2.5 w-2.5 mr-0.5" />{product.commission_rate}%
                </Badge>
              </div>
              <CardContent className="flex flex-col flex-1 p-3">
                <p className="text-sm font-medium line-clamp-2 mb-1">{product.title}</p>
                <div className="flex items-center gap-1 mb-2">
                  <Store className="h-3 w-3 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground truncate">{product.seller.name}</span>
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-bold text-orange-500">${product.price.toFixed(2)}</span>
                  {(product.rating ?? 0) > 0 && (
                    <span className="flex items-center gap-0.5 text-xs text-gray-500">
                      <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                      {product.rating!.toFixed(1)}
                    </span>
                  )}
                </div>
                <div className="text-xs text-muted-foreground mb-3">
                  Earn <span className="font-semibold text-green-600">${((product.price * product.commission_rate) / 100).toFixed(2)}</span> per sale
                </div>
                <Button
                  size="sm"
                  className="mt-auto w-full"
                  disabled={creatingFor === product.id}
                  onClick={() => {
                    setCreatingFor(product.id);
                    createLink.mutate({ data: { product_id: product.id } });
                  }}
                  data-testid={`button-get-link-${product.id}`}
                >
                  {creatingFor === product.id ? "Creating…" : "Get Link"}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AffiliateDashboard() {
  const [activeTab, setActiveTab] = useState<Tab>("marketplace");
  const [productId, setProductId] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: affiliate } = useGetMyAffiliate({ query: { queryKey: getGetMyAffiliateQueryKey() } });
  const { data: links } = useListAffiliateLinks({ query: { queryKey: getListAffiliateLinksQueryKey() } });
  const { data: earnings } = useListAffiliateEarnings({ query: { queryKey: getListAffiliateEarningsQueryKey() } });
  const { data: vendorEarnings } = useListAffiliateEarningsByVendor({
    query: { queryKey: getListAffiliateEarningsByVendorQueryKey() },
  });
  const { data: banners } = useListAffiliateBanners({ query: { queryKey: getListAffiliateBannersQueryKey() } });

  const createLink = useCreateAffiliateLink({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListAffiliateLinksQueryKey() });
        toast({ title: "Affiliate link created" });
        setProductId("");
      },
    },
  });

  const tabs: { id: Tab; label: string }[] = [
    { id: "marketplace", label: "Marketplace" },
    { id: "links", label: `My Links${links ? ` (${links.length})` : ""}` },
    { id: "banners", label: "Banners" },
    { id: "earnings", label: "Earnings" },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Affiliate Dashboard</h1>

      {/* Summary stats */}
      {affiliate && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-8">
          <Card data-testid="stat-total-earnings">
            <CardHeader className="pb-2"><CardTitle className="text-xs text-muted-foreground flex items-center gap-1"><DollarSign className="h-3 w-3" /> Total Earnings</CardTitle></CardHeader>
            <CardContent><p className="text-2xl font-bold text-green-600">${(affiliate.total_earnings ?? 0).toFixed(2)}</p></CardContent>
          </Card>
          <Card data-testid="stat-pending-earnings">
            <CardHeader className="pb-2"><CardTitle className="text-xs text-muted-foreground">Pending</CardTitle></CardHeader>
            <CardContent><p className="text-2xl font-bold">${(affiliate.pending_earnings ?? 0).toFixed(2)}</p></CardContent>
          </Card>
          <Card data-testid="stat-total-impressions">
            <CardHeader className="pb-2"><CardTitle className="text-xs text-muted-foreground flex items-center gap-1"><Eye className="h-3 w-3" /> Impressions</CardTitle></CardHeader>
            <CardContent><p className="text-2xl font-bold">{affiliate.total_impressions ?? 0}</p></CardContent>
          </Card>
          <Card data-testid="stat-total-clicks">
            <CardHeader className="pb-2"><CardTitle className="text-xs text-muted-foreground flex items-center gap-1"><MousePointerClick className="h-3 w-3" /> Clicks</CardTitle></CardHeader>
            <CardContent><p className="text-2xl font-bold">{affiliate.total_clicks}</p></CardContent>
          </Card>
          <Card data-testid="stat-conversions">
            <CardHeader className="pb-2"><CardTitle className="text-xs text-muted-foreground flex items-center gap-1"><TrendingUp className="h-3 w-3" /> Conversions</CardTitle></CardHeader>
            <CardContent><p className="text-2xl font-bold">{affiliate.total_conversions}</p></CardContent>
          </Card>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-sm font-medium transition-colors border-b-2 -mb-px ${
              activeTab === tab.id
                ? "border-orange-500 text-orange-600"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
            data-testid={`tab-${tab.id}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab: Marketplace */}
      {activeTab === "marketplace" && <MarketplaceTab />}

      {/* Tab: My Links */}
      {activeTab === "links" && (
        <div>
          <Card className="mb-6">
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><Link2 className="h-4 w-4" /> Create Link by Product ID</CardTitle></CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-3">
                Enter a Product ID to generate a unique referral link, or use <strong>Get Link</strong> directly from the Marketplace tab.
              </p>
              <div className="flex gap-3">
                <Input
                  placeholder="Product ID"
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                  type="number"
                  className="max-w-40"
                  data-testid="input-product-id"
                />
                <Button
                  onClick={() => createLink.mutate({ data: { product_id: parseInt(productId, 10) } })}
                  disabled={!productId || createLink.isPending}
                  data-testid="button-create-link"
                >
                  {createLink.isPending ? "Creating..." : "Create Link"}
                </Button>
              </div>
            </CardContent>
          </Card>

          {!links || links.length === 0 ? (
            <Card className="p-6 text-center"><p className="text-muted-foreground text-sm">No links yet. Browse the Marketplace tab to get started.</p></Card>
          ) : (
            <div className="space-y-2">
              {links.map((link) => (
                <Card key={link.id} className="p-4" data-testid={`card-link-${link.id}`}>
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-mono text-sm text-foreground truncate">{link.url}</p>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 shrink-0"
                          onClick={() => { navigator.clipboard.writeText(link.url ?? ""); toast({ title: "Link copied!" }); }}
                          data-testid={`button-copy-link-${link.id}`}
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                      <p className="text-xs text-muted-foreground">Code: {link.code}</p>
                      {link.seller_name && (
                        <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                          <Store className="h-3 w-3" /> {link.seller_name}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-sm shrink-0">
                      {link.commission_rate != null && (
                        <Badge variant="secondary" className="flex items-center gap-0.5">
                          <Percent className="h-2.5 w-2.5" />{link.commission_rate}% commission
                        </Badge>
                      )}
                      <span className="text-muted-foreground">{link.clicks} clicks</span>
                      <span className="text-muted-foreground">{link.conversions} conv.</span>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab: Banners */}
      {activeTab === "banners" && (
        <div>
          <BannerCreator links={links} />
          <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
            <Megaphone className="h-4 w-4 text-purple-500" /> My Banners
          </h2>
          {!banners || banners.length === 0 ? (
            <Card className="p-6 text-center"><p className="text-muted-foreground text-sm">No banners yet.</p></Card>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {banners.map((b) => {
                const imgUrl = `${import.meta.env.BASE_URL}api${b.image_url.replace(/^\/api/, "")}`;
                const embed = b.embed_code ?? "";
                return (
                  <Card key={b.id} className="p-4" data-testid={`card-banner-${b.id}`}>
                    <div className="flex flex-col items-center gap-3">
                      <img src={imgUrl} alt="banner preview" className="border rounded-md max-w-full" />
                      <div className="w-full">
                        <p className="text-xs text-muted-foreground mb-1">{b.size} · {b.headline ?? ""}</p>
                        <div className="flex gap-2">
                          <Input readOnly value={embed} className="text-xs font-mono" data-testid={`input-embed-${b.id}`} />
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => { navigator.clipboard.writeText(embed); toast({ title: "Embed code copied" }); }}
                            data-testid={`button-copy-embed-${b.id}`}
                          >
                            <Copy className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab: Earnings */}
      {activeTab === "earnings" && (
        <div>
          <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
            <Store className="h-4 w-4 text-orange-500" /> Earnings by Vendor
          </h2>
          {!vendorEarnings || vendorEarnings.length === 0 ? (
            <Card className="p-6 text-center mb-6"><p className="text-muted-foreground text-sm">No vendor earnings yet.</p></Card>
          ) : (
            <div className="space-y-2 mb-8">
              {vendorEarnings.map((v) => (
                <Card key={v.seller_id} className="p-4" data-testid={`card-vendor-${v.seller_id}`}>
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-medium text-sm">{v.seller_name}</p>
                      <div className="flex items-center gap-3 mt-1">
                        {v.commission_rate != null && (
                          <span className="text-xs text-muted-foreground flex items-center gap-0.5">
                            <Percent className="h-2.5 w-2.5" />{v.commission_rate}% rate
                          </span>
                        )}
                        <span className="text-xs text-muted-foreground">{v.conversions} sale{v.conversions !== 1 ? "s" : ""}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-green-600">${v.total_earned.toFixed(2)}</p>
                      <div className="flex gap-2 text-xs text-muted-foreground mt-0.5">
                        <span>${v.pending_earned.toFixed(2)} pending</span>
                        <span>·</span>
                        <span>${v.paid_earned.toFixed(2)} paid</span>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}

          <h2 className="text-lg font-semibold mb-3">Earnings History</h2>
          {!earnings || earnings.length === 0 ? (
            <Card className="p-6 text-center mb-6"><p className="text-muted-foreground text-sm">No earnings yet.</p></Card>
          ) : (
            <div className="space-y-2 mb-8">
              {earnings.map((e) => (
                <Card key={e.id} className="p-4 flex items-center justify-between" data-testid={`card-earning-${e.id}`}>
                  <div>
                    <p className="text-sm font-medium">Order #{e.order_id}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      {e.seller_name && (
                        <span className="text-xs text-muted-foreground">{e.seller_name}</span>
                      )}
                      {e.commission_rate != null && (
                        <span className="text-xs text-muted-foreground">· {e.commission_rate}% commission</span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">{new Date(e.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <p className="font-semibold text-green-600">+${e.amount.toFixed(2)}</p>
                    <Badge variant={e.status === "paid" ? "default" : "secondary"}>{e.status}</Badge>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Footer links (shown on all tabs) */}
      <div className="mt-8 space-y-3">
        <Link href="/affiliate/ads">
          <div className="flex items-center gap-4 p-5 bg-gradient-to-r from-orange-50 to-amber-50 rounded-xl border border-orange-200 hover:border-orange-400 hover:shadow-md transition-all cursor-pointer group">
            <div className="p-3 rounded-xl bg-orange-500 shrink-0 shadow-sm">
              <Megaphone className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-gray-900">Advertise on NekSell</p>
              <p className="text-sm text-gray-500">Buy ad packages and promote your links, banners, or website to thousands of buyers</p>
            </div>
            <ChevronRight className="w-5 h-5 text-orange-300 group-hover:text-orange-500 transition-colors" />
          </div>
        </Link>

        <Link href="/affiliate/support">
          <div className="flex items-center gap-4 p-5 bg-white rounded-xl border border-gray-100 shadow-sm hover:border-orange-200 hover:shadow-md transition-all cursor-pointer group">
            <div className="p-3 rounded-xl bg-orange-50 shrink-0">
              <LifeBuoy className="w-5 h-5 text-orange-500" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-gray-800">Support Center</p>
              <p className="text-sm text-gray-400">Submit a ticket — ask about commissions, links, or payouts</p>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-orange-400 transition-colors" />
          </div>
        </Link>
      </div>
    </div>
  );
}
