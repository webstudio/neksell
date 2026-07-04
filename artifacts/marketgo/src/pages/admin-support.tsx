import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "../lib/auth";
import {
  LifeBuoy, AlertCircle, Clock, CheckCircle2, Plus, Search,
  MessageSquare, ChevronLeft, User, Tag, X, Send,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TicketThread } from "@/components/ticket-thread";

const TOKEN = () => localStorage.getItem("token");
async function apiFetch(path: string, opts: RequestInit = {}) {
  const r = await fetch(`/api${path}`, {
    ...opts,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${TOKEN()}`, ...(opts.headers ?? {}) },
  });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

type TicketUser = { id: number; name: string; email: string; role: string } | null;
type Ticket = {
  id: number; subject: string; message: string; status: string; priority: string;
  category: string; admin_reply: string | null; replied_at: string | null;
  created_at: string; updated_at: string; user_id: number | null;
  sender_role: string; user: TicketUser; message_count?: number;
};

const STATUS_STYLE: Record<string, { cls: string; label: string; icon: React.ElementType }> = {
  open:        { cls: "bg-red-100 text-red-700",           label: "Open",        icon: AlertCircle },
  in_progress: { cls: "bg-blue-100 text-blue-700",         label: "In Progress", icon: Clock },
  resolved:    { cls: "bg-emerald-100 text-emerald-700",   label: "Resolved",    icon: CheckCircle2 },
  closed:      { cls: "bg-gray-100 text-gray-500",         label: "Closed",      icon: CheckCircle2 },
};
const PRIORITY_CLS: Record<string, string> = {
  low: "bg-gray-100 text-gray-500", medium: "bg-amber-100 text-amber-700",
  high: "bg-orange-100 text-orange-700", urgent: "bg-red-100 text-red-700",
};

export default function AdminSupport() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const { toast } = useToast();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selected, setSelected] = useState<Ticket | null>(null);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    user_id: "", subject: "", message: "", priority: "medium", category: "general",
  });

  const { data: tickets = [], isLoading } = useQuery<Ticket[]>({
    queryKey: ["admin-tickets"],
    queryFn: () => apiFetch("/support/tickets"),
  });

  const { data: users = [] } = useQuery<{ id: number; name: string; email: string; role: string }[]>({
    queryKey: ["admin-users-list"],
    queryFn: () => apiFetch("/admin/users?limit=200").then((d: any) => d.users ?? []),
  });

  const updateTicket = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Record<string, unknown> }) =>
      apiFetch(`/support/tickets/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
    onSuccess: (updated: Ticket) => {
      qc.invalidateQueries({ queryKey: ["admin-tickets"] });
      setSelectedStatus(updated.status);
      toast({ title: "Status updated" });
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const createTicket = useMutation({
    mutationFn: (data: typeof createForm) =>
      apiFetch("/support/admin/tickets", { method: "POST", body: JSON.stringify({ ...data, user_id: Number(data.user_id) }) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-tickets"] });
      toast({ title: "Message sent to customer" });
      setCreateOpen(false);
      setCreateForm({ user_id: "", subject: "", message: "", priority: "medium", category: "general" });
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  function openTicket(t: Ticket) {
    setSelected(t);
    setSelectedStatus(t.status);
  }

  const filtered = tickets.filter((t) => {
    const matchStatus = statusFilter === "all" || t.status === statusFilter;
    const q = search.toLowerCase();
    const matchSearch = !q ||
      t.subject.toLowerCase().includes(q) ||
      (t.user?.name ?? "").toLowerCase().includes(q) ||
      (t.user?.email ?? "").toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const openCount   = tickets.filter((t) => t.status === "open").length;
  const inProgCount = tickets.filter((t) => t.status === "in_progress").length;
  const resolved    = tickets.filter((t) => t.status === "resolved" || t.status === "closed").length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Support Tickets</h1>
          <p className="text-sm text-gray-400 mt-0.5">{tickets.length} total tickets</p>
        </div>
        <Button onClick={() => setCreateOpen(true)} className="bg-orange-500 hover:bg-orange-600 gap-2">
          <Plus className="w-4 h-4" /> New Ticket for Customer
        </Button>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Open",        count: openCount,   icon: AlertCircle,  bg: "bg-red-50",     ic: "text-red-500"     },
          { label: "In Progress", count: inProgCount, icon: Clock,        bg: "bg-blue-50",    ic: "text-blue-500"    },
          { label: "Resolved",    count: resolved,    icon: CheckCircle2, bg: "bg-emerald-50", ic: "text-emerald-500" },
        ].map(({ label, count, icon: Icon, bg, ic }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm flex items-center gap-3">
            <div className={`p-2.5 ${bg} rounded-xl`}><Icon className={`w-5 h-5 ${ic}`} /></div>
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wide font-medium">{label}</p>
              <p className="text-2xl font-bold text-gray-800">{count}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Two-pane layout */}
      <div className="flex gap-4" style={{ minHeight: 560 }}>
        {/* ── Left: ticket list ── */}
        <div className={`flex flex-col gap-3 ${selected ? "hidden lg:flex lg:w-80 shrink-0" : "flex-1"}`}>
          <div className="bg-white rounded-xl border border-gray-100 p-3 shadow-sm space-y-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search tickets…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-300"
              />
            </div>
            <div className="flex gap-1.5 flex-wrap">
              {["all", "open", "in_progress", "resolved", "closed"].map((s) => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors ${statusFilter === s ? "bg-orange-500 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
                >
                  {s === "in_progress" ? "In Progress" : s === "all" ? "All" : s}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden flex-1">
            {isLoading ? (
              <div className="divide-y divide-gray-50">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="px-4 py-4 space-y-2 animate-pulse">
                    <div className="h-3 w-3/4 bg-gray-100 rounded" />
                    <div className="h-3 w-1/2 bg-gray-100 rounded" />
                  </div>
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="px-6 py-16 text-center">
                <LifeBuoy className="w-10 h-10 text-gray-200 mx-auto mb-2" />
                <p className="text-gray-400 text-sm">No tickets found</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-50 overflow-y-auto" style={{ maxHeight: 460 }}>
                {filtered.map((t) => {
                  const st = STATUS_STYLE[t.status] ?? STATUS_STYLE.open;
                  const StatusIcon = st.icon;
                  const isSelected = selected?.id === t.id;
                  return (
                    <button
                      key={t.id}
                      onClick={() => openTicket(t)}
                      className={`w-full text-left px-4 py-3.5 hover:bg-orange-50/50 transition-colors ${isSelected ? "bg-orange-50 border-l-2 border-orange-500" : ""}`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <p className="text-sm font-semibold text-gray-800 truncate flex-1">{t.subject}</p>
                        <span className={`inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded-full shrink-0 ${st.cls}`}>
                          <StatusIcon className="w-2.5 h-2.5" />
                          {st.label}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 truncate">{t.user?.name ?? "Unknown"} · {t.user?.email ?? ""}</p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full capitalize ${PRIORITY_CLS[t.priority] ?? "bg-gray-100 text-gray-500"}`}>
                          {t.priority}
                        </span>
                        {(t.message_count ?? 0) > 0 && (
                          <span className="text-[10px] text-blue-500 font-medium flex items-center gap-0.5">
                            <MessageSquare className="w-2.5 h-2.5" /> {t.message_count}
                          </span>
                        )}
                        <span className="text-[10px] text-gray-300 ml-auto">
                          {new Date(t.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* ── Right: ticket detail ── */}
        {selected ? (
          <div className="flex-1 flex flex-col bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden" style={{ maxHeight: 560 }}>
            {/* Detail header */}
            <div className="px-6 py-4 border-b border-gray-100 flex items-start justify-between gap-4 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <button onClick={() => setSelected(null)} className="lg:hidden p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 shrink-0">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="min-w-0">
                  <p className="font-bold text-gray-900 truncate">{selected.subject}</p>
                  <p className="text-xs text-gray-400 mt-0.5">#{selected.id} · {new Date(selected.created_at).toLocaleString()}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button onClick={() => setSelected(null)} className="hidden lg:flex p-1.5 rounded-lg hover:bg-gray-100 text-gray-400">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* User info strip */}
            <div className="px-6 py-2.5 bg-gray-50 border-b border-gray-100 flex items-center gap-4 text-sm text-gray-600 shrink-0 flex-wrap">
              <span className="flex items-center gap-1.5"><User className="w-3.5 h-3.5 text-gray-400" />{selected.user?.name ?? "Unknown"}</span>
              <span className="text-gray-300">·</span>
              <span>{selected.user?.email ?? "—"}</span>
              <span className="text-gray-300">·</span>
              <span className="flex items-center gap-1.5"><Tag className="w-3.5 h-3.5 text-gray-400" />{selected.category}</span>
              <span className={`ml-auto text-xs font-medium px-2 py-0.5 rounded-full capitalize ${PRIORITY_CLS[selected.priority]}`}>
                {selected.priority}
              </span>
            </div>

            {/* Thread — fills remaining height */}
            <div className="flex-1 min-h-0">
              <TicketThread
                ticketId={selected.id}
                currentUserId={user?.id ?? 0}
                currentUserName={user?.name ?? "Admin"}
                currentUserRole="admin"
                ticketStatus={selectedStatus}
                isAdmin
                onStatusChange={(status) => {
                  updateTicket.mutate({ id: selected.id, data: { status } });
                }}
                statusUpdating={updateTicket.isPending}
              />
            </div>
          </div>
        ) : (
          <div className="flex-1 bg-white rounded-xl border border-gray-100 shadow-sm hidden lg:flex items-center justify-center">
            <div className="text-center text-gray-300">
              <MessageSquare className="w-12 h-12 mx-auto mb-3" />
              <p className="text-sm font-medium">Select a ticket to view the conversation</p>
            </div>
          </div>
        )}
      </div>

      {/* Create Ticket Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader><DialogTitle>Send Message to Customer</DialogTitle></DialogHeader>
          <div className="space-y-4 pt-1">
            <div className="space-y-1.5">
              <Label>Customer</Label>
              <Select value={createForm.user_id} onValueChange={(v) => setCreateForm((f) => ({ ...f, user_id: v }))}>
                <SelectTrigger><SelectValue placeholder="Select a customer…" /></SelectTrigger>
                <SelectContent>
                  {users.filter((u) => u.role !== "admin").map((u) => (
                    <SelectItem key={u.id} value={String(u.id)}>{u.name} — {u.email}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Subject</Label>
              <Input value={createForm.subject} onChange={(e) => setCreateForm((f) => ({ ...f, subject: e.target.value }))} placeholder="Brief subject line" />
            </div>
            <div className="space-y-1.5">
              <Label>Message</Label>
              <Textarea value={createForm.message} onChange={(e) => setCreateForm((f) => ({ ...f, message: e.target.value }))} placeholder="Write your message to the customer…" rows={4} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Priority</Label>
                <Select value={createForm.priority} onValueChange={(v) => setCreateForm((f) => ({ ...f, priority: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Category</Label>
                <Select value={createForm.category} onValueChange={(v) => setCreateForm((f) => ({ ...f, category: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">General</SelectItem>
                    <SelectItem value="billing">Billing</SelectItem>
                    <SelectItem value="technical">Technical</SelectItem>
                    <SelectItem value="account">Account</SelectItem>
                    <SelectItem value="order">Order</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button
              onClick={() => createTicket.mutate(createForm)}
              disabled={createTicket.isPending || !createForm.user_id || !createForm.subject || !createForm.message}
              className="bg-orange-500 hover:bg-orange-600 gap-2"
            >
              <Send className="w-3.5 h-3.5" />
              {createTicket.isPending ? "Sending…" : "Send to Customer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
