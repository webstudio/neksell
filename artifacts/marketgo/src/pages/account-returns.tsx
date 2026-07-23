import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "../lib/auth";
import { Redirect } from "wouter";
import {
  RotateCcw, Package, Clock, CheckCircle, XCircle, DollarSign,
  ChevronDown, ChevronUp, Plus, AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
const token = () => localStorage.getItem("token") ?? "";
const h = () => ({ "Content-Type": "application/json", Authorization: `Bearer ${token()}` });

type ReturnRequest = {
  id: number;
  order_id: number;
  order_number: string;
  reason: string;
  description: string;
  status: "pending" | "approved" | "rejected" | "refunded";
  refund_amount: number | null;
  refund_method: "wallet" | "original_payment" | null;
  admin_notes: string | null;
  created_at: string;
};

type Order = {
  id: number;
  order_number: string;
  status: string;
  total: number;
  created_at: string;
};

const REASONS = [
  { value: "defective", label: "Defective Product" },
  { value: "damaged", label: "Damaged in Shipping" },
  { value: "wrong_item", label: "Wrong Item Received" },
  { value: "not_as_described", label: "Not as Described" },
  { value: "other", label: "Other" },
];

const STATUS_CONFIG = {
  pending:  { label: "Pending Review", color: "bg-amber-100 text-amber-700",   icon: Clock,        desc: "We're reviewing your request." },
  approved: { label: "Approved",       color: "bg-blue-100 text-blue-700",     icon: CheckCircle,  desc: "Your return is approved. Refund will be processed shortly." },
  rejected: { label: "Rejected",       color: "bg-red-100 text-red-700",       icon: XCircle,      desc: "Your return request was declined." },
  refunded: { label: "Refunded",       color: "bg-emerald-100 text-emerald-700", icon: DollarSign, desc: "Your refund has been processed." },
} as const;

export default function AccountReturns() {
  const { user, token: authToken } = useAuth();
  const qc = useQueryClient();
  const { toast } = useToast();

  const [createOpen, setCreateOpen] = useState(false);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [form, setForm] = useState({ order_id: "", reason: "", description: "" });

  if (!authToken) return <Redirect to="/login" />;

  const { data: returns = [], isLoading } = useQuery<ReturnRequest[]>({
    queryKey: ["my-returns"],
    queryFn: () => fetch(`${BASE}/api/returns/my`, { headers: h() }).then(r => r.json()),
    enabled: !!authToken,
  });

  const { data: orders = [] } = useQuery<{ orders: Order[] }>({
    queryKey: ["my-orders-for-return"],
    queryFn: () => fetch(`${BASE}/api/orders?limit=50`, { headers: h() }).then(r => r.json()),
    enabled: createOpen,
    select: d => d,
  });

  const returnedOrderIds = new Set(returns.map(r => r.order_id));
  const eligibleOrders = (orders as unknown as { orders: Order[] })?.orders?.filter(
    o => o.status === "delivered" && !returnedOrderIds.has(o.id)
  ) ?? [];

  const createMutation = useMutation({
    mutationFn: () =>
      fetch(`${BASE}/api/returns`, {
        method: "POST", headers: h(),
        body: JSON.stringify({
          order_id: parseInt(form.order_id, 10),
          reason: form.reason,
          description: form.description,
        }),
      }).then(async r => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error ?? "Failed to submit return");
        return d;
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["my-returns"] });
      toast({ title: "Return request submitted", description: "We'll review your request and respond within 2-3 business days." });
      setCreateOpen(false);
      setForm({ order_id: "", reason: "", description: "" });
    },
    onError: (err: Error) => toast({ title: "Could not submit", description: err.message, variant: "destructive" }),
  });

  const canSubmit = form.order_id && form.reason && form.description.trim().length >= 20;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <RotateCcw className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">My Returns</h1>
            <p className="text-sm text-gray-500">Track your return requests and refunds</p>
          </div>
        </div>
        <Button
          className="bg-orange-500 hover:bg-orange-600 text-white"
          onClick={() => setCreateOpen(true)}
        >
          <Plus className="w-4 h-4 mr-1.5" />
          New Return
        </Button>
      </div>

      {/* Returns list */}
      {isLoading ? (
        <div className="py-16 text-center text-gray-400">Loading your returns…</div>
      ) : returns.length === 0 ? (
        <div className="py-16 text-center bg-white border border-gray-200 rounded-xl">
          <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-600 font-medium">No return requests yet</p>
          <p className="text-gray-400 text-sm mt-1 max-w-xs mx-auto">
            If you received a defective, damaged, or incorrect item, you can request a return.
          </p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => setCreateOpen(true)}
          >
            Request a Return
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {returns.map(ret => {
            const cfg = STATUS_CONFIG[ret.status];
            const Icon = cfg.icon;
            const isExpanded = expanded === ret.id;
            return (
              <div key={ret.id} className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                <div className="p-4 flex items-start gap-4 flex-wrap">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-gray-800">Return #{ret.id}</span>
                      <span className="text-gray-400 text-xs">·</span>
                      <span className="text-sm text-gray-500 font-mono">Order {ret.order_number}</span>
                      <Badge className={`${cfg.color} border-0 gap-1 text-xs`}>
                        <Icon className="w-3 h-3" />{cfg.label}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-500 mt-0.5">{cfg.desc}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    {ret.refund_amount != null && (
                      <span className={`text-base font-bold ${ret.status === "refunded" ? "text-emerald-600" : "text-gray-700"}`}>
                        ${ret.refund_amount.toFixed(2)}
                      </span>
                    )}
                    <span className="text-xs text-gray-400">
                      {new Date(ret.created_at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
                    </span>
                    <button
                      onClick={() => setExpanded(isExpanded ? null : ret.id)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="px-4 pb-4 pt-0 border-t border-gray-100 bg-gray-50 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3">
                      <div>
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Reason</p>
                        <p className="text-sm text-gray-700">
                          {REASONS.find(r => r.value === ret.reason)?.label ?? ret.reason}
                        </p>
                      </div>
                      {ret.refund_method && (
                        <div>
                          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Refund Method</p>
                          <p className="text-sm text-gray-700">
                            {ret.refund_method === "wallet" ? "Wallet Credit" : "Original Payment Method"}
                          </p>
                        </div>
                      )}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Your Description</p>
                      <p className="text-sm text-gray-700 leading-relaxed">{ret.description}</p>
                    </div>
                    {ret.admin_notes && (
                      <div className="bg-white border border-gray-200 rounded-lg p-3">
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Response from Support</p>
                        <p className="text-sm text-gray-700 leading-relaxed">{ret.admin_notes}</p>
                      </div>
                    )}
                    {ret.status === "refunded" && ret.refund_method === "wallet" && (
                      <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-lg p-3">
                        <DollarSign className="w-4 h-4 text-emerald-600 shrink-0" />
                        <p className="text-sm text-emerald-700">
                          <strong>${ret.refund_amount?.toFixed(2)}</strong> has been credited to your wallet.
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ── Create return dialog ─────────────────────────────── */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Request a Return</DialogTitle>
            <DialogDescription>
              Returns are accepted for delivered orders only. We'll review within 2–3 business days.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Select Order</Label>
              {eligibleOrders.length === 0 ? (
                <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-lg p-3">
                  <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                  <p className="text-sm text-amber-700">
                    No eligible orders found. Returns can only be requested for delivered orders that don't already have a return request.
                  </p>
                </div>
              ) : (
                <Select value={form.order_id} onValueChange={v => setForm(f => ({ ...f, order_id: v }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose an order…" />
                  </SelectTrigger>
                  <SelectContent>
                    {eligibleOrders.map(o => (
                      <SelectItem key={o.id} value={String(o.id)}>
                        {o.order_number} — ${o.total?.toFixed(2)} · {new Date(o.created_at).toLocaleDateString()}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            <div className="space-y-1.5">
              <Label>Reason for Return</Label>
              <Select value={form.reason} onValueChange={v => setForm(f => ({ ...f, reason: v }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a reason…" />
                </SelectTrigger>
                <SelectContent>
                  {REASONS.map(r => (
                    <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Describe the Issue</Label>
              <Textarea
                value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                placeholder="Please describe the issue in detail. Include what's wrong, when you noticed it, and any relevant details…"
                rows={5}
              />
              <p className="text-xs text-gray-400">{form.description.length} chars (minimum 20)</p>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)} disabled={createMutation.isPending}>
              Cancel
            </Button>
            <Button
              className="bg-orange-500 hover:bg-orange-600 text-white"
              disabled={!canSubmit || createMutation.isPending || eligibleOrders.length === 0}
              onClick={() => createMutation.mutate()}
            >
              {createMutation.isPending ? "Submitting…" : "Submit Return Request"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
