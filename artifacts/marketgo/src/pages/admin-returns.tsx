import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import {
  RotateCcw, Search, CheckCircle, XCircle, DollarSign, Eye,
  AlertTriangle, Clock, Package, ChevronDown, ChevronUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
const token = () => localStorage.getItem("token") ?? "";
const h = () => ({ "Content-Type": "application/json", Authorization: `Bearer ${token()}` });

type ReturnRequest = {
  id: number;
  order_id: number;
  user_id: number;
  order_number: string;
  reason: string;
  description: string;
  images: string[];
  status: "pending" | "approved" | "rejected" | "refunded";
  refund_amount: number | null;
  refund_method: "wallet" | "original_payment" | null;
  admin_notes: string | null;
  created_at: string;
  user_name?: string;
  user_email?: string;
  order_payment_method?: string;
  order_total?: number;
  order_items?: unknown[];
};

type Stats = {
  pending: { count: number; total: number };
  approved: { count: number; total: number };
  rejected: { count: number; total: number };
  refunded: { count: number; total: number };
};

const REASON_LABELS: Record<string, string> = {
  defective: "Defective Product",
  damaged: "Damaged in Shipping",
  wrong_item: "Wrong Item Received",
  not_as_described: "Not as Described",
  other: "Other",
};

const STATUS_CONFIG = {
  pending:  { label: "Pending",  color: "bg-amber-100 text-amber-700",   icon: Clock },
  approved: { label: "Approved", color: "bg-blue-100 text-blue-700",     icon: CheckCircle },
  rejected: { label: "Rejected", color: "bg-red-100 text-red-700",       icon: XCircle },
  refunded: { label: "Refunded", color: "bg-emerald-100 text-emerald-700", icon: DollarSign },
} as const;

export default function AdminReturns() {
  const qc = useQueryClient();
  const { toast } = useToast();

  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<ReturnRequest | null>(null);
  const [expanded, setExpanded] = useState<number | null>(null);

  // Action modal state
  const [actionModal, setActionModal] = useState<{ type: "approve" | "reject" | "refund"; ret: ReturnRequest } | null>(null);
  const [refundAmount, setRefundAmount] = useState("");
  const [refundMethod, setRefundMethod] = useState<"wallet" | "original_payment">("wallet");
  const [adminNotes, setAdminNotes] = useState("");

  const { data: statsData } = useQuery<Stats>({
    queryKey: ["admin-returns-stats"],
    queryFn: () => fetch(`${BASE}/api/admin/returns/stats`, { headers: h() }).then(r => r.json()),
  });

  const { data, isLoading } = useQuery<{ returns: ReturnRequest[]; total: number }>({
    queryKey: ["admin-returns", statusFilter, page],
    queryFn: () =>
      fetch(`${BASE}/api/admin/returns?status=${statusFilter}&page=${page}&limit=20`, { headers: h() })
        .then(r => r.json()),
  });

  const { data: detailData } = useQuery<ReturnRequest>({
    queryKey: ["admin-return-detail", selected?.id],
    queryFn: () =>
      fetch(`${BASE}/api/admin/returns/${selected!.id}`, { headers: h() }).then(r => r.json()),
    enabled: !!selected,
  });

  const actionMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: object }) =>
      fetch(`${BASE}/api/admin/returns/${id}`, {
        method: "PATCH", headers: h(), body: JSON.stringify(payload),
      }).then(async r => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error ?? "Action failed");
        return d;
      }),
    onSuccess: (_d, { payload }) => {
      qc.invalidateQueries({ queryKey: ["admin-returns"] });
      qc.invalidateQueries({ queryKey: ["admin-returns-stats"] });
      qc.invalidateQueries({ queryKey: ["admin-return-detail"] });
      const actionType = (payload as { action: string }).action;
      const messages = { approve: "Return approved", reject: "Return rejected", refund: "Refund processed & wallet credited" };
      toast({ title: messages[actionType as keyof typeof messages] ?? "Done" });
      setActionModal(null);
      setSelected(null);
      setAdminNotes("");
      setRefundAmount("");
    },
    onError: (err: Error) => toast({ title: "Error", description: err.message, variant: "destructive" }),
  });

  const returns = data?.returns ?? [];
  const total = data?.total ?? 0;
  const filtered = search
    ? returns.filter(r =>
        r.order_number.toLowerCase().includes(search.toLowerCase()) ||
        (r.user_name ?? "").toLowerCase().includes(search.toLowerCase()) ||
        (r.user_email ?? "").toLowerCase().includes(search.toLowerCase())
      )
    : returns;

  const totalPages = Math.ceil(total / 20);
  const stats = statsData;

  function openAction(type: "approve" | "reject" | "refund", ret: ReturnRequest) {
    setActionModal({ type, ret });
    setRefundAmount(String(ret.refund_amount ?? ret.order_total ?? ""));
    setRefundMethod("wallet");
    setAdminNotes(ret.admin_notes ?? "");
  }

  function submitAction() {
    if (!actionModal) return;
    const { type, ret } = actionModal;
    const payload: Record<string, unknown> = { action: type, admin_notes: adminNotes || undefined };
    if (type === "approve" || type === "refund") {
      payload.refund_amount = parseFloat(refundAmount) || ret.refund_amount;
      payload.refund_method = refundMethod;
    }
    actionMutation.mutate({ id: ret.id, payload });
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <RotateCcw className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Returns & Refunds</h1>
            <p className="text-sm text-gray-500">Review buyer return requests and process refunds</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {(["pending", "approved", "rejected", "refunded"] as const).map(s => {
          const cfg = STATUS_CONFIG[s];
          const Icon = cfg.icon;
          const stat = stats?.[s];
          return (
            <button
              key={s}
              onClick={() => { setStatusFilter(s); setPage(1); }}
              className={`bg-white border rounded-xl p-4 text-left transition-all hover:shadow-md ${
                statusFilter === s ? "ring-2 ring-offset-1 ring-blue-400 border-blue-200" : "border-gray-200"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">{cfg.label}</p>
                <Icon className={`w-4 h-4 ${statusFilter === s ? "text-blue-500" : "text-gray-400"}`} />
              </div>
              <p className="text-2xl font-bold text-gray-900">{stat?.count ?? 0}</p>
              {s === "refunded" && (
                <p className="text-xs text-emerald-600 font-medium mt-0.5">${(stat?.total ?? 0).toFixed(2)} refunded</p>
              )}
            </button>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search order #, customer…" className="pl-9" />
        </div>
        <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
          {(["all", "pending", "approved", "rejected", "refunded"] as const).map(s => (
            <button
              key={s}
              onClick={() => { setStatusFilter(s); setPage(1); }}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors capitalize ${
                statusFilter === s ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        {isLoading ? (
          <div className="py-16 text-center text-gray-400">Loading…</div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <RotateCcw className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No return requests found</p>
            <p className="text-gray-400 text-sm mt-1">Return requests will appear here when buyers submit them</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {filtered.map(ret => {
              const cfg = STATUS_CONFIG[ret.status];
              const Icon = cfg.icon;
              const isExpanded = expanded === ret.id;
              return (
                <div key={ret.id} className="hover:bg-gray-50 transition-colors">
                  <div className="px-5 py-4 flex items-center gap-4 flex-wrap">
                    {/* Return ID + order */}
                    <div className="flex-1 min-w-48">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-gray-800 text-sm">#{ret.id}</span>
                        <span className="text-gray-400 text-xs">•</span>
                        <span className="text-xs text-gray-500 font-mono">Order {ret.order_number}</span>
                      </div>
                      <p className="text-sm text-gray-600 mt-0.5">{ret.user_name ?? "Unknown"}</p>
                      <p className="text-xs text-gray-400">{ret.user_email}</p>
                    </div>

                    {/* Reason */}
                    <div className="min-w-36">
                      <span className="text-xs font-medium text-gray-500">Reason</span>
                      <p className="text-sm text-gray-700 mt-0.5">{REASON_LABELS[ret.reason] ?? ret.reason}</p>
                    </div>

                    {/* Amount */}
                    <div className="min-w-20 text-right">
                      <span className="text-xs font-medium text-gray-500">Amount</span>
                      <p className="text-sm font-semibold text-gray-800 mt-0.5">
                        {ret.refund_amount != null ? `$${ret.refund_amount.toFixed(2)}` : "—"}
                      </p>
                    </div>

                    {/* Status */}
                    <Badge className={`${cfg.color} border-0 gap-1 shrink-0`}>
                      <Icon className="w-3 h-3" />
                      {cfg.label}
                    </Badge>

                    {/* Date */}
                    <span className="text-xs text-gray-400 shrink-0">
                      {new Date(ret.created_at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
                    </span>

                    {/* Actions */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => setSelected(ret)}>
                        <Eye className="w-3.5 h-3.5 mr-1" />
                        Review
                      </Button>
                      {ret.status === "pending" && (
                        <>
                          <Button size="sm" className="h-7 text-xs bg-emerald-500 hover:bg-emerald-600 text-white border-0"
                            onClick={() => openAction("approve", ret)}>
                            <CheckCircle className="w-3.5 h-3.5 mr-1" />Approve
                          </Button>
                          <Button size="sm" variant="outline" className="h-7 text-xs text-red-500 hover:bg-red-50 border-red-200"
                            onClick={() => openAction("reject", ret)}>
                            <XCircle className="w-3.5 h-3.5 mr-1" />Reject
                          </Button>
                        </>
                      )}
                      {ret.status === "approved" && (
                        <Button size="sm" className="h-7 text-xs bg-blue-500 hover:bg-blue-600 text-white border-0"
                          onClick={() => openAction("refund", ret)}>
                          <DollarSign className="w-3.5 h-3.5 mr-1" />Refund
                        </Button>
                      )}
                      <button
                        onClick={() => setExpanded(isExpanded ? null : ret.id)}
                        className="p-1 text-gray-400 hover:text-gray-600"
                      >
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Expanded description */}
                  {isExpanded && (
                    <div className="px-5 pb-4 bg-gray-50 border-t border-gray-100">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3">
                        <div>
                          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Customer Description</p>
                          <p className="text-sm text-gray-700 leading-relaxed">{ret.description}</p>
                        </div>
                        {ret.admin_notes && (
                          <div>
                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Admin Notes</p>
                            <p className="text-sm text-gray-700 leading-relaxed">{ret.admin_notes}</p>
                          </div>
                        )}
                        {ret.refund_method && (
                          <div>
                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Refund Method</p>
                            <p className="text-sm text-gray-700">{ret.refund_method === "wallet" ? "Wallet Credit" : "Original Payment Method"}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500">{total} total requests</p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>Previous</Button>
            <span className="text-sm text-gray-500 self-center">Page {page} of {totalPages}</span>
            <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>Next</Button>
          </div>
        </div>
      )}

      {/* ── Detail modal ──────────────────────────────────────────────────── */}
      <Dialog open={!!selected} onOpenChange={open => !open && setSelected(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Return Request #{selected?.id}</DialogTitle>
            <DialogDescription>
              Order {selected?.order_number} · {selected?.user_name} ({selected?.user_email})
            </DialogDescription>
          </DialogHeader>
          {detailData && (
            <div className="space-y-4 pt-2">
              {/* Status badge */}
              <div className="flex items-center gap-3">
                {(() => { const cfg = STATUS_CONFIG[detailData.status]; const Icon = cfg.icon;
                  return <Badge className={`${cfg.color} border-0 gap-1`}><Icon className="w-3.5 h-3.5" />{cfg.label}</Badge>; })()}
                <span className="text-sm text-gray-500">{new Date(detailData.created_at).toLocaleString()}</span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Reason</p>
                  <p className="text-sm font-medium text-gray-800">{REASON_LABELS[detailData.reason] ?? detailData.reason}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Refund Amount</p>
                  <p className="text-xl font-bold text-gray-900">
                    {detailData.refund_amount != null ? `$${detailData.refund_amount.toFixed(2)}` : "Not set"}
                  </p>
                  {detailData.refund_method && (
                    <p className="text-xs text-gray-500 mt-1">via {detailData.refund_method === "wallet" ? "Wallet Credit" : "Original Payment"}</p>
                  )}
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Customer Description</p>
                <p className="text-sm text-gray-700 leading-relaxed">{detailData.description}</p>
              </div>

              {detailData.order_items && Array.isArray(detailData.order_items) && detailData.order_items.length > 0 && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Order Items</p>
                  <div className="space-y-1.5">
                    {(detailData.order_items as { name: string; quantity: number; price: number }[]).map((item, i) => (
                      <div key={i} className="flex items-center justify-between text-sm">
                        <span className="text-gray-700">{item.name} × {item.quantity}</span>
                        <span className="font-medium text-gray-800">${(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {detailData.admin_notes && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                  <p className="text-xs font-semibold text-amber-700 uppercase tracking-wider mb-1.5">Admin Notes</p>
                  <p className="text-sm text-gray-700">{detailData.admin_notes}</p>
                </div>
              )}

              {/* Quick action buttons in detail view */}
              {detailData.status === "pending" && (
                <div className="flex gap-2 pt-2">
                  <Button className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white"
                    onClick={() => { setSelected(null); openAction("approve", detailData); }}>
                    <CheckCircle className="w-4 h-4 mr-2" />Approve Return
                  </Button>
                  <Button variant="outline" className="flex-1 text-red-500 border-red-200 hover:bg-red-50"
                    onClick={() => { setSelected(null); openAction("reject", detailData); }}>
                    <XCircle className="w-4 h-4 mr-2" />Reject Return
                  </Button>
                </div>
              )}
              {detailData.status === "approved" && (
                <Button className="w-full bg-blue-500 hover:bg-blue-600 text-white"
                  onClick={() => { setSelected(null); openAction("refund", detailData); }}>
                  <DollarSign className="w-4 h-4 mr-2" />Process Refund
                </Button>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelected(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Action modal (approve / reject / refund) ─────────────────────── */}
      <AlertDialog open={!!actionModal} onOpenChange={open => !open && setActionModal(null)}>
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              {actionModal?.type === "approve" && <><CheckCircle className="w-5 h-5 text-emerald-500" />Approve Return</>}
              {actionModal?.type === "reject" && <><XCircle className="w-5 h-5 text-red-500" />Reject Return</>}
              {actionModal?.type === "refund" && <><DollarSign className="w-5 h-5 text-blue-500" />Process Refund</>}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {actionModal?.type === "approve" && "Set the refund amount and method. The buyer will be notified and the refund will be held until you process it."}
              {actionModal?.type === "reject" && "The buyer will be notified that their return request has been declined."}
              {actionModal?.type === "refund" && "This will immediately credit the buyer's wallet and mark the order as refunded."}
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="space-y-4 py-2">
            {(actionModal?.type === "approve" || actionModal?.type === "refund") && (
              <>
                <div className="space-y-1.5">
                  <Label>Refund Amount ($)</Label>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={refundAmount}
                    onChange={e => setRefundAmount(e.target.value)}
                    placeholder="0.00"
                  />
                  <p className="text-xs text-gray-400">
                    Order total: ${actionModal?.ret.order_total?.toFixed(2) ?? "—"}
                  </p>
                </div>
                <div className="space-y-1.5">
                  <Label>Refund Method</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {(["wallet", "original_payment"] as const).map(m => (
                      <button
                        key={m}
                        onClick={() => setRefundMethod(m)}
                        className={`px-3 py-2.5 rounded-lg border text-sm font-medium transition-all ${
                          refundMethod === m
                            ? "bg-blue-50 border-blue-400 text-blue-700 ring-2 ring-blue-200"
                            : "border-gray-200 text-gray-600 hover:border-gray-300"
                        }`}
                      >
                        {m === "wallet" ? "💳 Wallet Credit" : "🏦 Original Payment"}
                      </button>
                    ))}
                  </div>
                  {refundMethod === "wallet" && actionModal?.type === "refund" && (
                    <p className="text-xs text-emerald-600 flex items-center gap-1">
                      <CheckCircle className="w-3.5 h-3.5" />
                      Amount will be credited to buyer's wallet immediately
                    </p>
                  )}
                </div>
              </>
            )}

            <div className="space-y-1.5">
              <Label>Admin Notes {actionModal?.type !== "reject" && <span className="text-gray-400">(optional)</span>}</Label>
              <Textarea
                value={adminNotes}
                onChange={e => setAdminNotes(e.target.value)}
                placeholder={
                  actionModal?.type === "reject"
                    ? "Explain why the return was rejected…"
                    : "Internal note about this return…"
                }
                rows={3}
              />
            </div>

            {actionModal?.type === "reject" && (
              <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg p-3">
                <AlertTriangle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <p className="text-xs text-red-700">
                  Rejecting a return cannot be undone. The order will remain in its current status.
                </p>
              </div>
            )}
            {actionModal?.type === "refund" && (
              <div className="flex items-start gap-2 bg-blue-50 border border-blue-200 rounded-lg p-3">
                <Package className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                <p className="text-xs text-blue-700">
                  The order status will be changed to <strong>Refunded</strong>. This cannot be undone.
                </p>
              </div>
            )}
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={actionMutation.isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={submitAction}
              disabled={actionMutation.isPending}
              className={
                actionModal?.type === "approve" ? "bg-emerald-500 hover:bg-emerald-600" :
                actionModal?.type === "reject" ? "bg-red-500 hover:bg-red-600" :
                "bg-blue-500 hover:bg-blue-600"
              }
            >
              {actionMutation.isPending ? "Processing…" :
                actionModal?.type === "approve" ? "Approve Return" :
                actionModal?.type === "reject" ? "Reject Return" :
                "Process Refund"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
