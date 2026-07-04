import { useState } from "react";
import {
  useGetDashboardSummary, useGetRevenueChart,
  useGetSellerAffiliateCommission, useUpdateSellerAffiliateCommission,
  getGetSellerAffiliateCommissionQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { Percent } from "lucide-react";

export default function SellerDashboard() {
  const { data: summary, isLoading: summaryLoading } = useGetDashboardSummary();
  const { data: chartData, isLoading: chartLoading } = useGetRevenueChart();
  const { data: commissionData, isLoading: commissionLoading } = useGetSellerAffiliateCommission({
    query: { queryKey: getGetSellerAffiliateCommissionQueryKey() },
  });

  const [editingRate, setEditingRate] = useState(false);
  const [rateInput, setRateInput] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const updateCommission = useUpdateSellerAffiliateCommission({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetSellerAffiliateCommissionQueryKey() });
        toast({ title: "Affiliate commission rate updated" });
        setEditingRate(false);
      },
      onError: () => toast({ title: "Failed to update rate", variant: "destructive" }),
    },
  });

  const handleSaveRate = () => {
    const rate = parseFloat(rateInput);
    if (isNaN(rate) || rate < 0 || rate > 100) {
      toast({ title: "Enter a value between 0 and 100", variant: "destructive" });
      return;
    }
    updateCommission.mutate({ data: { commission_rate: rate } });
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8">Seller Dashboard</h1>

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[
          { title: "Total Revenue", value: summary?.total_revenue ? `$${summary.total_revenue.toFixed(2)}` : "$0.00" },
          { title: "Total Orders", value: summary?.total_orders || 0 },
          { title: "Total Products", value: summary?.total_products || 0 },
          { title: "Pending Orders", value: summary?.pending_orders || 0 }
        ].map((stat, i) => (
          <Card key={i}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
            </CardHeader>
            <CardContent>
              {summaryLoading ? (
                <Skeleton className="h-8 w-24" />
              ) : (
                <div className="text-2xl font-bold">{stat.value}</div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts area */}
      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Revenue Overview</CardTitle>
          </CardHeader>
          <CardContent>
            {chartLoading ? (
              <Skeleton className="h-[300px] w-full" />
            ) : chartData && chartData.length > 0 ? (
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis
                      dataKey="date"
                      tickFormatter={(val) => new Date(val).toLocaleDateString(undefined, {month: 'short', day: 'numeric'})}
                      axisLine={false} tickLine={false}
                      tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} dy={10}
                    />
                    <YAxis
                      axisLine={false} tickLine={false}
                      tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}}
                      tickFormatter={(val) => `$${val}`}
                    />
                    <Tooltip
                      contentStyle={{backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px'}}
                      formatter={(value: number) => [`$${value.toFixed(2)}`, 'Revenue']}
                      labelFormatter={(label) => new Date(label as string).toLocaleDateString()}
                    />
                    <Area type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-[300px] w-full flex items-center justify-center text-muted-foreground border border-dashed rounded-lg">
                No revenue data available
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] flex items-center justify-center text-muted-foreground text-sm text-center">
              Load recent orders here.
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Affiliate Commission Rate */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Percent className="h-4 w-4 text-orange-500" />
            Affiliate Commission Rate
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            Set the percentage affiliates earn on each sale made through their referral links for your products.
            Affiliates can see this rate when generating links.
          </p>
          {commissionLoading ? (
            <Skeleton className="h-10 w-48" />
          ) : editingRate ? (
            <div className="flex items-end gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="rate-input">Commission % (0–100)</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="rate-input"
                    type="number"
                    min={0}
                    max={100}
                    step={0.5}
                    value={rateInput}
                    onChange={(e) => setRateInput(e.target.value)}
                    className="w-28"
                    data-testid="input-commission-rate"
                  />
                  <span className="text-muted-foreground">%</span>
                </div>
              </div>
              <Button onClick={handleSaveRate} disabled={updateCommission.isPending} data-testid="button-save-rate">
                {updateCommission.isPending ? "Saving…" : "Save"}
              </Button>
              <Button variant="ghost" onClick={() => setEditingRate(false)}>Cancel</Button>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <div className="text-3xl font-bold text-orange-500">
                {commissionData?.commission_rate ?? 10}%
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => { setRateInput(String(commissionData?.commission_rate ?? 10)); setEditingRate(true); }}
                data-testid="button-edit-rate"
              >
                Edit Rate
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
