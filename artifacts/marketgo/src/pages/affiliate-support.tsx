import { useState } from "react";
import { useAuth } from "../lib/auth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LifeBuoy, Plus, MessageSquare, Clock, CheckCircle2, AlertCircle, ChevronLeft, ChevronRight, Send, Tag } from "lucide-react";
import { Link } from "wouter";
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

type Ticket = {
  id: number; subject: string; message: string; status: string;
  priority: string; category: string; admin_reply: string | null;
  replied_at: string | null; created_at: string; sender_role: string;
  message_count?: number;
};

const STATUS: Record<string, { cls: string; label: string; icon: React.ElementType }> = {
  open:        { cls: "bg-red-100 text-red-700",           label: "Open",        icon: AlertCircle },
  in_progress: { cls: "bg-blue-100 text-blue-700",         label: "In Progress", icon: Clock },
  resolved:    { cls: "bg-emerald-100 text-emerald-700",   label: "Resolved",    icon: CheckCircle2 },
  closed:      { cls: "bg-gray-100 text-gray-500",         label: "Closed",      icon: CheckCircle2 },
};
const PRIORITY_CLS: Record<string, string> = {
  low: "bg-gray-100 text-gray-500", medium: "bg-amber-100 text-amber-700",
  high: "bg-orange-100 text-orange-700", urgent: "bg-red-100 text-red-700",
};
const CATEGORIES = [
  { value: "general",     label: "General" },
  { value: "commissions", label: "Commissions & Earnings" },
  { value: "links",       label: "Affiliate Links" },
  { value: "payouts",     label: "Payouts" },
  { value: "account",     label: "Account" },
  { value: "technical",   label: "Technical Issue" },
];

export default function AffiliateSupport() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const { toast } = useToast();

  const [createOpen, setCreateOpen] = useState(false);
  const [selected, setSelected] = useState<Ticket | null>(null);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [form, setForm] = useState({ subject: "", message: "", priority: "medium", category: "general" });
  const [filter, setFilter] = useState("all");

  const { data: tickets = [], isLoading } = useQuery<Ticket[]>({
    queryKey: ["affiliate-tickets"],
    queryFn: () => apiFetch("/support/tickets"),
    enabled: !!user,
  });

  const createTicket = useMutation({
    mutationFn: (data: typeof form) =>
      apiFetch("/support/tickets", { method: "POST", body: JSON.stringify(data) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["affiliate-tickets"] });
      toast({ title: "Ticket submitted", description: "Admin team will reply shortly." });
      setCreateOpen(false);
      setForm({ subject: "", message: "", priority: "medium", category: "general" });
    },
    onError: (e: Error) => toast({ title: "Failed to submit", description: e.message, variant: "destructive" }),
  });

  function openTicket(t: Ticket) {
    setSelected(t);
    setSelectedStatus(t.status);
  }

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <LifeBuoy className="w-14 h-14 text-gray-200 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-gray-700 mb-2">Sign in to view support tickets</h2>
        <p className="text-gray-400 text-sm">Please log in to contact the support team.</p>
      </div>
    );
  }

  const filtered = filter === "all" ? tickets : tickets.filter((t) => t.status === filter);
  const openCount = tickets.filter((t) => t.status === "open" || t.status === "in_progress").length;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-400 mb-6">
        <Link href="/affiliate/dashboard" className="hover:text-orange-500 transition-colors">Affiliate Dashboard</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-gray-700 font-medium">Support</span>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <LifeBuoy className="w-6 h-6 text-orange-500" /> Affiliate Support
          </h1>
          <p className="text-sm text-gray-400 mt-0.5">Get help from the admin team about commissions, links, and payouts</p>
        </div>
        <div className="flex items-center gap-3">
          {openCount > 0 && (
            <Badge className="bg-orange-100 text-orange-700 border-orange-200 font-semibold">{openCount} open</Badge>
          )}
          <Button onClick={() => setCreateOpen(true)} className="bg-orange-500 hover:bg-orange-600 gap-2">
            <Plus className="w-4 h-4" /> New Ticket
          </Button>
        </div>
      </div>

      {/* Ticket Detail */}
      {selected ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col" style={{ height: 560 }}>
          <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-3 shrink-0">
            <button onClick={() => setSelected(null)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-gray-900 truncate">{selected.subject}</p>
              <div className="flex items-center gap-2 mt-0.5">
                <span className={`inline-flex items-center text-xs font-medium px-2 py-0.5 rounded-full ${STATUS[selectedStatus]?.cls ?? ""}`}>
                  {selectedStatus.replace("_", " ")}
                </span>
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${PRIORITY_CLS[selected.priority]}`}>
                  {selected.priority}
                </span>
              </div>
            </div>
          </div>
          <div className="flex-1 min-h-0">
            <TicketThread
              ticketId={selected.id}
              currentUserId={user.id}
              currentUserName={user.name ?? "Affiliate"}
              currentUserRole="affiliate"
              ticketStatus={selectedStatus}
            />
          </div>
        </div>
      ) : (
        <div>
          {/* Status filter */}
          <div className="flex gap-2 mb-4 flex-wrap">
            {["all", "open", "in_progress", "resolved", "closed"].map((s) => (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className={`text-xs font-medium px-3 py-1.5 rounded-full border transition-all capitalize ${
                  filter === s ? "bg-orange-500 border-orange-500 text-white" : "border-gray-200 text-gray-500 hover:border-gray-300 bg-white"
                }`}
              >
                {s === "all" ? "All" : s.replace("_", " ")}
              </button>
            ))}
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => <div key={i} className="h-24 bg-gray-100 animate-pulse rounded-xl" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
              <LifeBuoy className="w-14 h-14 text-gray-200 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-600 mb-1">No support tickets yet</h3>
              <p className="text-gray-400 text-sm mb-6">Have a question about commissions, links, or payouts? Submit a ticket.</p>
              <Button onClick={() => setCreateOpen(true)} className="bg-orange-500 hover:bg-orange-600 gap-2">
                <Plus className="w-4 h-4" /> Create your first ticket
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((ticket) => {
                const st = STATUS[ticket.status] ?? STATUS.open;
                const StatusIcon = st.icon;
                return (
                  <button
                    key={ticket.id}
                    onClick={() => openTicket(ticket)}
                    className="w-full text-left bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md hover:border-orange-200 transition-all p-5"
                  >
                    <div className="flex items-start gap-4">
                      <div className="p-2 rounded-xl shrink-0 bg-orange-50">
                        <StatusIcon className="w-4 h-4 text-orange-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <p className="font-semibold text-gray-800 truncate">{ticket.subject}</p>
                          <span className={`text-xs font-medium px-2 py-0.5 rounded-full shrink-0 ${st.cls}`}>{st.label}</span>
                        </div>
                        <p className="text-sm text-gray-500 truncate mb-2">{ticket.message}</p>
                        <div className="flex items-center gap-3 text-xs text-gray-400">
                          <span className={`font-medium px-1.5 py-0.5 rounded-full capitalize ${PRIORITY_CLS[ticket.priority]}`}>{ticket.priority}</span>
                          <span className="flex items-center gap-1 capitalize"><Tag className="w-3 h-3" />{ticket.category}</span>
                          <span>{new Date(ticket.created_at).toLocaleDateString()}</span>
                          {(ticket.message_count ?? 0) > 1 && (
                            <span className="flex items-center gap-1 text-emerald-600 font-medium ml-auto">
                              <MessageSquare className="w-3 h-3" /> {ticket.message_count} messages
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Create Ticket Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <LifeBuoy className="w-4 h-4 text-orange-500" /> New Support Ticket
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-1">
            <div className="space-y-1.5">
              <Label>Subject</Label>
              <Input value={form.subject} onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))} placeholder="Brief description of your issue" />
            </div>
            <div className="space-y-1.5">
              <Label>Message</Label>
              <Textarea value={form.message} onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))} placeholder="Describe your issue in detail…" rows={4} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Priority</Label>
                <Select value={form.priority} onValueChange={(v) => setForm((f) => ({ ...f, priority: v }))}>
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
                <Select value={form.category} onValueChange={(v) => setForm((f) => ({ ...f, category: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button onClick={() => createTicket.mutate(form)} disabled={createTicket.isPending || !form.subject || !form.message} className="w-full bg-orange-500 hover:bg-orange-600 gap-2">
              <Send className="w-4 h-4" />
              {createTicket.isPending ? "Submitting…" : "Submit Ticket"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
