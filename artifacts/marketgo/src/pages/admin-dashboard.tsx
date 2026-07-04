import {
  useAdminGetStats,
  useGetRevenueChart,
  useGetRecentOrders,
  useAdminListSellers,
  getAdminGetStatsQueryKey,
  getGetRevenueChartQueryKey,
  getGetRecentOrdersQueryKey,
} from "@workspace/api-client-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import {
  Users, Store, Package, ShoppingCart, DollarSign,
  AlertTriangle, Megaphone, Ticket, TrendingUp, Clock,
} from "lucide-react";

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  accent = "orange",
}: {
  icon: typeof Users;
  label: string;
  value: string | number;
  sub?: string;
  accent?: "orange" | "blue" | "green" | "red" | "purple" | "amber";
}) {
  const colors = {
    orange: "bg-orange-50 text-orange-500",
    blue: "bg-blue-50 text-blue-500",
    green: "bg-emerald-50 text-emerald-500",
    red: "bg-red-50 text-red-500",
    purple: "bg-purple-50 text-purple-500",
    amber: "bg-amber-50 text-amber-500",
  };
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5 flex items-start gap-4 shadow-sm">
      <div className={`rounded-xl p-2.5 ${colors[accent]}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">{label}</p>
        <p className="text-2xl font-bold text-gray-800 mt-0.5">{value}</p>
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

const STATUS_COLOR: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700",
  processing: "bg-blue-100 text-blue-700",
  shipped: "bg-purple-100 text-purple-700",
  delivered: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-red-100 text-red-700",
  refunded: "bg-gray-100 text-gray-600",
};

export default function AdminDashboard() {
  const { data: stats, isLoading } = useAdminGetStats({ query: { queryKey: getAdminGetStatsQueryKey() } });
  const { data: chart } = useGetRevenueChart({ query: { queryKey: getGetRevenueChartQueryKey() } });
  const { data: recentOrders } = useGetRecentOrders({ query: { queryKey: getGetRecentOrdersQueryKey() } });
  const { data: pendingSellers } = useAdminListSellers({ status: "pending" });

  const orders = recentOrders ?? [];
  const sellers = pendingSellers?.sellers ?? [];

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-400 mt-0.5">Platform overview and key metrics</p>
      </div>

      {/* Stats grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-24 bg-gray-100 animate-pulse rounded-xl" />
          ))}
        </div>
      ) : stats ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={Users} label="Total Users" value={stats.total_users.toLocaleString()} accent="blue" />
          <StatCard icon={Store} label="Total Sellers" value={stats.total_sellers.toLocaleString()} sub={`${stats.pending_sellers ?? 0} pending approval`} accent="orange" />
          <StatCard icon={Package} label="Total Products" value={stats.total_products.toLocaleString()} accent="purple" />
          <StatCard icon={ShoppingCart} label="Total Orders" value={stats.total_orders.toLocaleString()} accent="blue" />
          <StatCard icon={DollarSign} label="Total Revenue" value={`$${stats.total_revenue.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} accent="green" />
          <StatCard icon={AlertTriangle} label="Pending Sellers" value={stats.pending_sellers ?? 0} sub="Awaiting approval" accent="amber" />
          <StatCard icon={Megaphone} label="Active Campaigns" value={stats.active_campaigns ?? 0} accent="purple" />
          <StatCard icon={Ticket} label="Open Tickets" value={stats.open_tickets ?? 0} accent="red" />
        </div>
      ) : null}

      {/* Charts + breakdowns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue chart */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-gray-800">Revenue</h2>
              <p className="text-xs text-gray-400">Last 7 days</p>
            </div>
            <TrendingUp className="w-4 h-4 text-emerald-500" />
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={chart ?? []}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f97316" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 12 }}
                formatter={(v: number) => [`$${v.toFixed(2)}`, "Revenue"]}
              />
              <Area type="monotone" dataKey="revenue" stroke="#f97316" fill="url(#revGrad)" strokeWidth={2.5} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Users by role */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
          <h2 className="text-base font-semibold text-gray-800 mb-1">Users by Role</h2>
          <p className="text-xs text-gray-400 mb-5">Breakdown across all roles</p>
          <div className="space-y-4">
            {(stats?.users_by_role ?? []).map((r) => {
              const total = stats?.total_users ?? 1;
              const pct = Math.round((r.count / total) * 100);
              const colors: Record<string, string> = {
                buyer: "bg-blue-500",
                seller: "bg-orange-500",
                admin: "bg-purple-500",
                affiliate: "bg-emerald-500",
              };
              return (
                <div key={r.role}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="capitalize font-medium text-gray-700">{r.role}</span>
                    <span className="text-gray-400">{r.count} ({pct}%)</span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${colors[r.role] ?? "bg-gray-400"}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent orders + pending sellers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent orders */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-gray-800">Recent Orders</h2>
              <p className="text-xs text-gray-400">Latest platform activity</p>
            </div>
            <Clock className="w-4 h-4 text-gray-300" />
          </div>
          {orders.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-gray-400">No recent orders</div>
          ) : (
            <div className="divide-y divide-gray-50">
              {orders.slice(0, 6).map((order) => (
                <div key={order.id} className="px-6 py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-gray-800">Order #{order.id}</p>
                    <p className="text-xs text-gray-400">{new Date(order.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_COLOR[order.status] ?? "bg-gray-100 text-gray-600"}`}>
                      {order.status}
                    </span>
                    <span className="text-sm font-semibold text-gray-700">${Number(order.total_amount).toFixed(2)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pending sellers */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-gray-800">Pending Sellers</h2>
              <p className="text-xs text-gray-400">Awaiting your approval</p>
            </div>
            {sellers.length > 0 && (
              <span className="text-xs font-bold bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">
                {sellers.length}
              </span>
            )}
          </div>
          {sellers.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-gray-400">No pending sellers 🎉</div>
          ) : (
            <div className="divide-y divide-gray-50">
              {sellers.slice(0, 5).map((s) => (
                <div key={s.id} className="px-6 py-3 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 font-bold text-sm flex items-center justify-center shrink-0">
                    {s.business_name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">{s.business_name}</p>
                    <p className="text-xs text-gray-400">{s.total_products} products · {s.total_sales} sales</p>
                  </div>
                  <a href="/admin/sellers" className="text-xs text-orange-500 hover:underline font-medium">
                    Review →
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
