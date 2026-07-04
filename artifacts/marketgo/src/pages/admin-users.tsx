import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import {
  Search, ChevronLeft, ChevronRight, CheckCircle, MailCheck,
  PhoneCall, Clock, UserCheck, ShieldAlert, Store,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";

const TOKEN = () => localStorage.getItem("token");

async function apiFetch(path: string, opts: RequestInit = {}) {
  const r = await fetch(`/api${path}`, {
    ...opts,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${TOKEN()}`, ...(opts.headers ?? {}) },
  });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

type User = {
  id: number; name: string; email: string; role: string; status: string;
  email_verified?: boolean; phone_verified?: boolean;
  country_code: string | null; created_at: string;
  seller_id: number | null;
  seller_business_name: string | null;
};

const ROLE_COLOR: Record<string, string> = {
  buyer:     "bg-blue-100 text-blue-700",
  seller:    "bg-orange-100 text-orange-700",
  admin:     "bg-purple-100 text-purple-700",
  affiliate: "bg-emerald-100 text-emerald-700",
};

const STATUS_STYLE: Record<string, { cls: string; label: string }> = {
  active:    { cls: "bg-emerald-100 text-emerald-700", label: "Active" },
  pending:   { cls: "bg-amber-100 text-amber-700",    label: "Pending" },
  suspended: { cls: "bg-red-100 text-red-600",        label: "Suspended" },
  banned:    { cls: "bg-gray-200 text-gray-600",      label: "Banned" },
};

const FILTERS = ["all", "pending", "active", "buyer", "seller", "affiliate", "admin"];

export default function AdminUsers() {
  const [page, setPage]           = useState(1);
  const [filter, setFilter]       = useState("all");
  const [search, setSearch]       = useState("");
  const { toast } = useToast();
  const qc = useQueryClient();
  const LIMIT = 20;

  /* Build query params based on filter */
  const params = new URLSearchParams({ page: String(page), limit: String(LIMIT) });
  if (filter === "pending")   params.set("status", "pending");
  else if (filter === "active") params.set("status", "active");
  else if (!["all"].includes(filter)) params.set("role", filter);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-users", filter, page],
    queryFn: () => apiFetch(`/admin/users?${params}`),
  });

  const updateUser = useMutation({
    mutationFn: ({ id, updates }: { id: number; updates: Record<string, unknown> }) =>
      apiFetch(`/admin/users/${id}`, { method: "PATCH", body: JSON.stringify(updates) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-users"] });
      toast({ title: "User updated" });
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const approve = (id: number) => updateUser.mutate({ id, updates: { status: "active" } });
  const suspend = (id: number) => updateUser.mutate({ id, updates: { status: "suspended" } });

  const rawUsers: User[] = data?.users ?? [];
  const users = rawUsers.filter(
    (u) => !search ||
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );
  const total = data?.total ?? 0;
  const totalPages = Math.ceil(total / LIMIT);

  /* pending count for badge */
  const { data: pendingData } = useQuery({
    queryKey: ["admin-users-pending-count"],
    queryFn: () => apiFetch("/admin/users?status=pending&limit=1"),
  });
  const pendingCount: number = pendingData?.total ?? 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Users</h1>
          <p className="text-sm text-gray-400 mt-0.5">{total.toLocaleString()} total users</p>
        </div>
        {pendingCount > 0 && (
          <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 px-4 py-2 rounded-xl">
            <Clock className="w-4 h-4 text-amber-500" />
            <span className="text-sm font-medium text-amber-700">
              {pendingCount} account{pendingCount !== 1 ? "s" : ""} awaiting approval
            </span>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-100 p-4 flex flex-col sm:flex-row gap-3 shadow-sm">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name or email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-300"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => { setFilter(f); setPage(1); }}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors capitalize flex items-center gap-1.5 ${
                filter === f ? "bg-orange-500 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {f === "pending" && pendingCount > 0 && (
                <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${filter === "pending" ? "bg-white text-orange-600" : "bg-amber-500 text-white"}`}>
                  {pendingCount}
                </span>
              )}
              {f === "all" ? "All" : f}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="divide-y divide-gray-50">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="px-6 py-4 flex items-center gap-4">
                <div className="w-9 h-9 rounded-full bg-gray-100 animate-pulse" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-40 bg-gray-100 animate-pulse rounded" />
                  <div className="h-3 w-56 bg-gray-100 animate-pulse rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : users.length === 0 ? (
          <div className="px-6 py-16 text-center text-gray-400">
            <UserCheck className="w-10 h-10 mx-auto mb-3 text-gray-300" />
            No users found
          </div>
        ) : (
          <>
            <div className="px-6 py-3 bg-gray-50 border-b border-gray-100 grid grid-cols-12 gap-2 text-xs font-semibold text-gray-400 uppercase tracking-wide">
              <div className="col-span-3">User</div>
              <div className="col-span-2">Role</div>
              <div className="col-span-2">Seller Store</div>
              <div className="col-span-1">Status</div>
              <div className="col-span-2">Verified</div>
              <div className="col-span-2">Actions</div>
            </div>

            <div className="divide-y divide-gray-50">
              {users.map((user) => {
                const st = STATUS_STYLE[user.status] ?? { cls: "bg-gray-100 text-gray-500", label: user.status };
                const isPending = user.status === "pending";
                return (
                  <div
                    key={user.id}
                    className={`px-6 py-4 grid grid-cols-12 gap-2 items-center hover:bg-gray-50/50 transition-colors ${isPending ? "bg-amber-50/30" : ""}`}
                  >
                    {/* User info */}
                    <div className="col-span-3 flex items-center gap-3 min-w-0">
                      <div className={`w-9 h-9 rounded-full text-sm font-bold flex items-center justify-center shrink-0 ${
                        isPending ? "bg-amber-100 text-amber-600" : "bg-orange-100 text-orange-600"
                      }`}>
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-800 truncate">{user.name}</p>
                        <p className="text-xs text-gray-400 truncate">{user.email}</p>
                        <p className="text-xs text-gray-300">{new Date(user.created_at).toLocaleDateString()}</p>
                      </div>
                    </div>

                    {/* Role — clickable for sellers (links to their vendor profile) */}
                    <div className="col-span-2">
                      {user.role === "seller" && user.seller_id ? (
                        <Link href={`/sellers/${user.seller_id}`}>
                          <Badge className={`text-xs capitalize cursor-pointer hover:opacity-80 transition-opacity ${ROLE_COLOR[user.role]}`}>
                            {user.role}
                          </Badge>
                        </Link>
                      ) : (
                        <Badge className={`text-xs capitalize ${ROLE_COLOR[user.role] ?? "bg-gray-100 text-gray-600"}`}>
                          {user.role}
                        </Badge>
                      )}
                    </div>

                    {/* Seller Store */}
                    <div className="col-span-2">
                      {user.role === "seller" && user.seller_id ? (
                        <Link
                          href={`/sellers/${user.seller_id}`}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-orange-600 hover:text-orange-700 hover:underline transition-colors"
                        >
                          <Store className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate max-w-[7rem]">{user.seller_business_name ?? "View Store"}</span>
                        </Link>
                      ) : (
                        <span className="text-xs text-gray-300">—</span>
                      )}
                    </div>

                    {/* Status */}
                    <div className="col-span-1">
                      <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${st.cls}`}>
                        {isPending && <Clock className="w-3 h-3" />}
                        {st.label}
                      </span>
                    </div>

                    {/* Verification badges */}
                    <div className="col-span-2 flex flex-col gap-1">
                      <span className={`inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded-full ${
                        user.email_verified ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-400"
                      }`}>
                        <MailCheck className="w-3 h-3" />
                        {user.email_verified ? "Email ✓" : "Email ✗"}
                      </span>
                      <span className={`inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded-full ${
                        user.phone_verified ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-400"
                      }`}>
                        <PhoneCall className="w-3 h-3" />
                        {user.phone_verified ? "Phone ✓" : "Phone ✗"}
                      </span>
                    </div>

                    {/* Actions */}
                    <div className="col-span-2 flex items-center gap-2">
                      {isPending ? (
                        <button
                          onClick={() => approve(user.id)}
                          disabled={updateUser.isPending}
                          className="flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg bg-emerald-500 text-white hover:bg-emerald-600 transition-colors disabled:opacity-50"
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                          Approve
                        </button>
                      ) : (
                        <select
                          value={user.status}
                          onChange={(e) => updateUser.mutate({ id: user.id, updates: { status: e.target.value } })}
                          className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-orange-300 bg-white"
                        >
                          <option value="active">Active</option>
                          <option value="pending">Pending</option>
                          <option value="suspended">Suspend</option>
                          <option value="banned">Ban</option>
                        </select>
                      )}
                      {user.status === "active" && (
                        <button
                          onClick={() => suspend(user.id)}
                          title="Suspend"
                          className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                        >
                          <ShieldAlert className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-400">Page {page} of {totalPages} · {total} users</p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => p - 1)}
              disabled={page === 1}
              className="p-2 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setPage((p) => p + 1)}
              disabled={page === totalPages}
              className="p-2 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
