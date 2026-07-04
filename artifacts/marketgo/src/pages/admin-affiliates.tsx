import { useState } from "react";
import {
  useAdminListAffiliates, useAdminUpdateAffiliateStatus, useAdminUpdateAffiliateCommission,
  getAdminListAffiliatesQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import {
  Search, CheckCircle, Ban, DollarSign, Link2, TrendingUp, Percent, Edit2, X, Check,
} from "lucide-react";

const STATUS_COLOR: Record<string, string> = {
  active:    "bg-emerald-100 text-emerald-700",
  suspended: "bg-red-100 text-red-700",
  pending:   "bg-amber-100 text-amber-700",
};

export default function AdminAffiliates() {
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [editingRate, setEditingRate] = useState<{ id: number; value: string } | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const params = statusFilter !== "all" ? { status: statusFilter } : {};
  const { data, isLoading } = useAdminListAffiliates(params, {
    query: { queryKey: getAdminListAffiliatesQueryKey(params) },
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: getAdminListAffiliatesQueryKey(params) });

  const updateStatus = useAdminUpdateAffiliateStatus({
    mutation: {
      onSuccess: (_, vars) => {
        invalidate();
        toast({ title: `Affiliate ${vars.data.status}` });
      },
    },
  });

  const updateCommission = useAdminUpdateAffiliateCommission({
    mutation: {
      onSuccess: () => {
        invalidate();
        setEditingRate(null);
        toast({ title: "Commission rate updated" });
      },
      onError: () => toast({ title: "Failed to update rate", variant: "destructive" }),
    },
  });

  const affiliates = (data?.affiliates ?? []).filter(
    (a) => !search || a.user_name.toLowerCase().includes(search.toLowerCase()) || a.user_email.toLowerCase().includes(search.toLowerCase()) || a.referral_code.toLowerCase().includes(search.toLowerCase())
  );
  const total = data?.total ?? 0;

  const totalEarned = affiliates.reduce((s, a) => s + a.total_earned, 0);
  const totalPending = affiliates.reduce((s, a) => s + a.pending_balance, 0);
  const totalLinks = affiliates.reduce((s, a) => s + a.total_links, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Affiliates</h1>
        <p className="text-sm text-gray-400 mt-0.5">{total} affiliates · manage commissions and status</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Link2,    label: "Total Affiliates",  value: total,                      color: "text-blue-600",   bg: "bg-blue-50" },
          { icon: DollarSign, label: "Total Earned",    value: `$${totalEarned.toFixed(2)}`, color: "text-green-600", bg: "bg-green-50" },
          { icon: TrendingUp, label: "Pending Payouts", value: `$${totalPending.toFixed(2)}`, color: "text-amber-600", bg: "bg-amber-50" },
          { icon: Percent,  label: "Total Links",       value: totalLinks,                  color: "text-purple-600", bg: "bg-purple-50" },
        ].map(({ icon: Icon, label, value, color, bg }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex items-center gap-3">
            <div className={`p-2.5 rounded-lg ${bg}`}><Icon className={`w-5 h-5 ${color}`} /></div>
            <div>
              <p className="text-xs text-gray-400">{label}</p>
              <p className={`text-xl font-bold ${color}`}>{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-100 p-4 flex flex-col sm:flex-row gap-3 shadow-sm">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name, email, or code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-300"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {["all", "active", "pending", "suspended"].map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors capitalize ${
                statusFilter === s ? "bg-orange-500 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {s === "all" ? "All" : s}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-gray-400 text-sm">Loading affiliates…</div>
        ) : affiliates.length === 0 ? (
          <div className="p-8 text-center text-gray-400 text-sm">No affiliates found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/60">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Affiliate</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Code</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Commission</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Earned</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Pending</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Links</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {affiliates.map((a) => (
                  <tr key={a.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">{a.user_name}</p>
                      <p className="text-xs text-gray-400">{a.user_email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs bg-gray-100 px-2 py-1 rounded">{a.referral_code}</span>
                    </td>
                    <td className="px-4 py-3">
                      {editingRate?.id === a.id ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            min={0}
                            max={100}
                            step={0.5}
                            value={editingRate.value}
                            onChange={(e) => setEditingRate({ id: a.id, value: e.target.value })}
                            className="w-16 px-2 py-1 text-xs border border-orange-300 rounded focus:outline-none focus:ring-1 focus:ring-orange-400"
                            autoFocus
                          />
                          <span className="text-xs text-gray-400">%</span>
                          <button
                            onClick={() => updateCommission.mutate({ id: a.id, data: { commission_rate: parseFloat(editingRate.value) } })}
                            disabled={updateCommission.isPending}
                            className="p-1 text-green-600 hover:text-green-700"
                            title="Save"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => setEditingRate(null)} className="p-1 text-gray-400 hover:text-gray-600" title="Cancel">
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 group">
                          <span className="font-medium text-orange-600">{a.commission_rate}%</span>
                          <button
                            onClick={() => setEditingRate({ id: a.id, value: String(a.commission_rate) })}
                            className="opacity-0 group-hover:opacity-100 transition-opacity p-0.5 text-gray-400 hover:text-gray-600"
                            title="Edit commission"
                          >
                            <Edit2 className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-green-600">${a.total_earned.toFixed(2)}</td>
                    <td className="px-4 py-3 text-right text-amber-600">${a.pending_balance.toFixed(2)}</td>
                    <td className="px-4 py-3 text-right text-gray-600">{a.total_links}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium capitalize ${STATUS_COLOR[a.status] ?? "bg-gray-100 text-gray-600"}`}>
                        {a.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        {a.status !== "active" && (
                          <button
                            onClick={() => updateStatus.mutate({ id: a.id, data: { status: "active" } })}
                            disabled={updateStatus.isPending}
                            className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors"
                            title="Activate"
                          >
                            <CheckCircle className="w-3.5 h-3.5" /> Activate
                          </button>
                        )}
                        {a.status !== "suspended" && (
                          <button
                            onClick={() => updateStatus.mutate({ id: a.id, data: { status: "suspended" } })}
                            disabled={updateStatus.isPending}
                            className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-red-50 text-red-700 hover:bg-red-100 transition-colors"
                            title="Suspend"
                          >
                            <Ban className="w-3.5 h-3.5" /> Suspend
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="text-xs text-gray-400 text-right">
        Showing {affiliates.length} of {total} affiliates
      </p>
    </div>
  );
}
