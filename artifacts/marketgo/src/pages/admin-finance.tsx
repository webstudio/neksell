import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import {
  DollarSign, TrendingUp, TrendingDown, CreditCard, Percent,
  Users, ArrowUpRight, ArrowDownRight, ChevronLeft, ChevronRight,
} from "lucide-react";

const TOKEN = () => localStorage.getItem("token");
async function apiFetch(path: string) {
  const r = await fetch(`/api${path}`, { headers: { Authorization: `Bearer ${TOKEN()}` } });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

type FinanceStats = {
  total_revenue: number; order_count: number;
  this_month_revenue: number; last_month_revenue: number;
  platform_commission: number; this_month_commission: number;
  affiliate_total: number; affiliate_pending: number; affiliate_paid: number;
  by_payment_method: { method: string; count: number; amount: number }[];
};

type Transaction = {
  id: number; order_number: string | null; status: string;
  total: number; subtotal: number; discount: number; shipping: number;
  tax: number; currency: string; payment_method: string | null;
  created_at: string; user_name: string | null; user_email: string | null;
};

function fmt(n: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 }).format(n ?? 0);
}

const STATUS_STYLE: Record<string, string> = {
  completed: "bg-green-100 text-green-700",
  delivered: "bg-green-100 text-green-700",
  pending: "bg-yellow-100 text-yellow-700",
  processing: "bg-blue-100 text-blue-700",
  cancelled: "bg-red-100 text-red-700",
  refunded: "bg-gray-100 text-gray-600",
};

export default function AdminFinance() {
  const [page, setPage] = useState(1);
  const LIMIT = 15;

  const { data: stats } = useQuery<FinanceStats>({
    queryKey: ["finance-stats"],
    queryFn: () => apiFetch("/admin/finance/stats"),
  });

  const { data: txData } = useQuery<{ transactions: Transaction[]; total: number; page: number }>({
    queryKey: ["finance-transactions", page],
    queryFn: () => apiFetch(`/admin/finance/transactions?page=${page}&limit=${LIMIT}`),
  });

  const transactions = txData?.transactions ?? [];
  const totalTx = txData?.total ?? 0;
  const totalPages = Math.ceil(totalTx / LIMIT);

  const monthChange = stats
    ? stats.last_month_revenue > 0
      ? ((stats.this_month_revenue - stats.last_month_revenue) / stats.last_month_revenue) * 100
      : 100
    : 0;

  const STAT_CARDS = [
    {
      label: "Total Revenue",
      value: fmt(stats?.total_revenue ?? 0),
      sub: `${stats?.order_count ?? 0} orders`,
      icon: DollarSign,
      color: "from-orange-500 to-orange-600",
      textColor: "text-white",
    },
    {
      label: "This Month",
      value: fmt(stats?.this_month_revenue ?? 0),
      sub: monthChange >= 0
        ? `+${monthChange.toFixed(1)}% vs last month`
        : `${monthChange.toFixed(1)}% vs last month`,
      trend: monthChange,
      icon: TrendingUp,
      color: "from-blue-500 to-blue-600",
      textColor: "text-white",
    },
    {
      label: "Platform Commission (10%)",
      value: fmt(stats?.platform_commission ?? 0),
      sub: `${fmt(stats?.this_month_commission ?? 0)} this month`,
      icon: Percent,
      color: "from-emerald-500 to-emerald-600",
      textColor: "text-white",
    },
    {
      label: "Affiliate Payouts",
      value: fmt(stats?.affiliate_total ?? 0),
      sub: `${fmt(stats?.affiliate_pending ?? 0)} pending`,
      icon: Users,
      color: "from-purple-500 to-purple-600",
      textColor: "text-white",
    },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Finance</h1>
          <p className="text-sm text-gray-500 mt-0.5">Revenue, commissions, and transaction history</p>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {STAT_CARDS.map(({ label, value, sub, trend, icon: Icon, color, textColor }) => (
            <div key={label} className={`rounded-xl bg-gradient-to-br ${color} p-5 shadow-sm`}>
              <div className="flex items-start justify-between mb-3">
                <p className="text-sm font-medium text-white/80">{label}</p>
                <div className="w-9 h-9 rounded-lg bg-white/20 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-white" />
                </div>
              </div>
              <p className={`text-2xl font-bold ${textColor} mb-1`}>{value}</p>
              <p className="text-xs text-white/70 flex items-center gap-1">
                {trend !== undefined && (
                  trend >= 0
                    ? <ArrowUpRight className="w-3 h-3 text-white" />
                    : <ArrowDownRight className="w-3 h-3 text-white" />
                )}
                {sub}
              </p>
            </div>
          ))}
        </div>

        {/* Commission info + Payment methods */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Commission box */}
          <div className="bg-white rounded-xl border border-gray-100 p-5 space-y-4">
            <h2 className="font-semibold text-gray-800 flex items-center gap-2">
              <Percent className="w-4 h-4 text-orange-500" /> Commission Structure
            </h2>
            <div className="space-y-3">
              {[
                { label: "Base Rate (all sellers)", rate: "10%", note: "Default platform fee" },
                { label: "Basic Package sellers", rate: "8%", note: "Reduced rate for subscribers" },
                { label: "Pro Package sellers", rate: "5%", note: "Lower fee for Pro plan" },
                { label: "Enterprise Package", rate: "3%", note: "Lowest fee, highest volume" },
              ].map(({ label, rate, note }) => (
                <div key={label} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-gray-700">{label}</p>
                    <p className="text-xs text-gray-400">{note}</p>
                  </div>
                  <span className="text-lg font-bold text-orange-500">{rate}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-100 pt-3">
              <p className="text-xs text-gray-400">
                Commission is collected on each completed order. Configure rates in Settings → Commission.
              </p>
            </div>
          </div>

          {/* Payment methods breakdown */}
          <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 p-5 space-y-4">
            <h2 className="font-semibold text-gray-800 flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-orange-500" /> Revenue by Payment Method
            </h2>
            {!stats?.by_payment_method?.length ? (
              <p className="text-sm text-gray-400 py-8 text-center">No payment data yet</p>
            ) : (
              <div className="space-y-3">
                {stats.by_payment_method
                  .sort((a, b) => b.amount - a.amount)
                  .map(({ method, count, amount }) => {
                    const pct = stats.total_revenue > 0 ? (amount / stats.total_revenue) * 100 : 0;
                    return (
                      <div key={method} className="space-y-1.5">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium text-gray-700 capitalize">{method}</span>
                          <span className="text-gray-500">{fmt(amount)} · {count} orders</span>
                        </div>
                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-orange-400 rounded-full transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <p className="text-xs text-gray-400 text-right">{pct.toFixed(1)}%</p>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        </div>

        {/* Transactions table */}
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-semibold text-gray-800">Transactions</h2>
            <span className="text-sm text-gray-400">{totalTx} total</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {["Order #", "Customer", "Amount", "Commission", "Method", "Status", "Date"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {transactions.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-gray-400">No transactions yet</td>
                  </tr>
                ) : (
                  transactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 font-mono text-xs text-gray-600">
                        {tx.order_number ?? `#${tx.id}`}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-800">{tx.user_name ?? "—"}</p>
                        <p className="text-xs text-gray-400">{tx.user_email}</p>
                      </td>
                      <td className="px-4 py-3 font-semibold text-gray-800">{fmt(tx.total)}</td>
                      <td className="px-4 py-3 text-emerald-600 font-medium">{fmt(tx.total * 0.1)}</td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1 text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full capitalize">
                          <CreditCard className="w-3 h-3" />
                          {tx.payment_method ?? "—"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <Badge className={`text-xs capitalize ${STATUS_STYLE[tx.status] ?? "bg-gray-100 text-gray-600"}`}>
                          {tx.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-gray-400 text-xs whitespace-nowrap">
                        {new Date(tx.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between">
              <p className="text-sm text-gray-500">
                Page {page} of {totalPages}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="p-1.5 rounded-md border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page >= totalPages}
                  className="p-1.5 rounded-md border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
    </div>
  );
}
