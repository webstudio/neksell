import { useState } from "react";
import {
  useGetMyAffiliate, useListAffiliateLinks, useListAffiliateEarnings,
  useListAffiliateEarningsByVendor, useCreateAffiliateLink,
  useListAffiliateBanners, useCreateAffiliateBanner,
  getGetMyAffiliateQueryKey, getListAffiliateLinksQueryKey,
  getListAffiliateEarningsQueryKey, getListAffiliateEarningsByVendorQueryKey,
  getListAffiliateBannersQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Link2, DollarSign, MousePointerClick, TrendingUp, LifeBuoy, ChevronRight,
  Store, Percent, Megaphone, Eye, Image as ImageIcon, Copy,
} from "lucide-react";
import { Link } from "wouter";

const BANNER_SIZES = ["300x250", "728x90", "160x600", "320x50"] as const;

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

export default function AffiliateDashboard() {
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

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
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

      {/* Create link */}
      <Card className="mb-8">
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><Link2 className="h-4 w-4" /> Create Affiliate Link</CardTitle></CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-3">Enter a Product ID to generate a unique referral link. The vendor's commission rate will be displayed after creation.</p>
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

      {/* My Links */}
      <h2 className="text-lg font-semibold mb-3">My Links</h2>
      {!links || links.length === 0 ? (
        <Card className="p-6 text-center mb-6"><p className="text-muted-foreground text-sm">No links yet.</p></Card>
      ) : (
        <div className="space-y-2 mb-8">
          {links.map((link) => (
            <Card key={link.id} className="p-4" data-testid={`card-link-${link.id}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-sm text-foreground truncate">{link.url}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Code: {link.code}</p>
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

      {/* Banners */}
      <BannerCreator links={links} />

      <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
        <Megaphone className="h-4 w-4 text-purple-500" /> My Banners
      </h2>
      {!banners || banners.length === 0 ? (
        <Card className="p-6 text-center mb-6"><p className="text-muted-foreground text-sm">No banners yet.</p></Card>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4 mb-8">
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

      {/* Earnings by Vendor */}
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

      {/* All Earnings history */}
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

      {/* Advertise promo card */}
      <Link href="/affiliate/ads">
        <div className="flex items-center gap-4 p-5 bg-gradient-to-r from-orange-50 to-amber-50 rounded-xl border border-orange-200 hover:border-orange-400 hover:shadow-md transition-all cursor-pointer group mb-4">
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

      {/* Support link */}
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
  );
}
