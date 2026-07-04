import { useState } from "react";
import {
  useListAdPackages,
  useListAdCampaigns,
  useCreateAdCampaign,
  getListAdPackagesQueryKey,
  getListAdCampaignsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Plus, BarChart2, MousePointerClick } from "lucide-react";

export default function SellerAds() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ package_id: "", name: "", type: "banner", placement: "homepage", title: "", target_url: "" });

  const { data: packages } = useListAdPackages({ query: { queryKey: getListAdPackagesQueryKey() } });
  const { data: campaigns, isLoading } = useListAdCampaigns({ query: { queryKey: getListAdCampaignsQueryKey() } });

  const create = useCreateAdCampaign({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListAdCampaignsQueryKey() });
        toast({ title: "Campaign created" });
        setOpen(false);
        setForm({ package_id: "", name: "", type: "banner", placement: "homepage", title: "", target_url: "" });
      },
    },
  });

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Ad Campaigns</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-create-campaign"><Plus className="h-4 w-4 mr-2" /> New Campaign</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader><DialogTitle>Create Ad Campaign</DialogTitle></DialogHeader>
            <div className="space-y-4 pt-2">
              <div>
                <Label>Package</Label>
                <Select onValueChange={(v) => setForm(f => ({ ...f, package_id: v }))} value={form.package_id}>
                  <SelectTrigger data-testid="select-package"><SelectValue placeholder="Select package" /></SelectTrigger>
                  <SelectContent>
                    {(packages ?? []).map((p) => (
                      <SelectItem key={p.id} value={p.id.toString()}>{p.name} — ${p.price}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Campaign Name</Label>
                <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} data-testid="input-campaign-name" />
              </div>
              <div>
                <Label>Title</Label>
                <Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} data-testid="input-campaign-title" />
              </div>
              <div>
                <Label>Target URL</Label>
                <Input value={form.target_url} onChange={e => setForm(f => ({ ...f, target_url: e.target.value }))} data-testid="input-target-url" placeholder="https://..." />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Type</Label>
                  <Select onValueChange={(v) => setForm(f => ({ ...f, type: v }))} value={form.type}>
                    <SelectTrigger data-testid="select-type"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="banner">Banner</SelectItem>
                      <SelectItem value="product">Product</SelectItem>
                      <SelectItem value="sidebar">Sidebar</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Placement</Label>
                  <Select onValueChange={(v) => setForm(f => ({ ...f, placement: v }))} value={form.placement}>
                    <SelectTrigger data-testid="select-placement"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="homepage">Homepage</SelectItem>
                      <SelectItem value="category">Category</SelectItem>
                      <SelectItem value="sidebar">Sidebar</SelectItem>
                      <SelectItem value="search">Search</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button
                className="w-full"
                disabled={create.isPending || !form.package_id || !form.name}
                data-testid="button-submit-campaign"
                onClick={() => create.mutate({ data: { package_id: parseInt(form.package_id, 10), name: form.name, type: form.type, placement: form.placement, title: form.title || null, target_url: form.target_url || null, description: null, image_url: null, start_date: null, end_date: null } })}
              >
                {create.isPending ? "Creating..." : "Create Campaign"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {(packages ?? []).map((pkg) => (
          <Card key={pkg.id} className="border-2 border-muted hover:border-primary transition-colors" data-testid={`card-package-${pkg.id}`}>
            <CardHeader><CardTitle className="text-base">{pkg.name}</CardTitle></CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-primary mb-1">${pkg.price}</p>
              <p className="text-sm text-muted-foreground">{pkg.duration_days} days · {pkg.max_ads} ads</p>
              <ul className="mt-3 space-y-1">
                {(pkg.features ?? []).map((f, i) => <li key={i} className="text-xs text-muted-foreground">• {f}</li>)}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>

      <h2 className="text-lg font-semibold mb-4">My Campaigns</h2>
      {isLoading ? (
        <div className="space-y-3">{[1,2].map(i => <div key={i} className="h-20 bg-muted animate-pulse rounded-lg" />)}</div>
      ) : !campaigns || campaigns.length === 0 ? (
        <Card className="p-8 text-center"><p className="text-muted-foreground">No campaigns yet.</p></Card>
      ) : (
        <div className="space-y-3">
          {campaigns.map((c) => (
            <Card key={c.id} className="p-4 flex items-center justify-between" data-testid={`card-campaign-${c.id}`}>
              <div>
                <p className="font-semibold">{c.name}</p>
                <p className="text-sm text-muted-foreground">{c.type} · {c.placement}</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-center text-xs text-muted-foreground">
                  <p className="text-lg font-bold text-foreground flex items-center gap-1"><BarChart2 className="h-3 w-3" /> {c.impressions}</p>
                  <p>impressions</p>
                </div>
                <div className="text-center text-xs text-muted-foreground">
                  <p className="text-lg font-bold text-foreground flex items-center gap-1"><MousePointerClick className="h-3 w-3" /> {c.clicks}</p>
                  <p>clicks</p>
                </div>
                <Badge variant={c.status === "active" ? "default" : "secondary"}>{c.status}</Badge>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
