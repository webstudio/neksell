import { useState } from "react";
import { useAuth } from "../lib/auth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LifeBuoy, Plus, MessageSquare, Clock, CheckCircle2, AlertCircle, ChevronLeft, Send, Calendar } from "lucide-react";
import { TicketThread } from "@/components/ticket-thread";
import { useI18n } from "@/lib/i18n";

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

const PRIORITY_CLS: Record<string, string> = {
  low: "bg-gray-100 text-gray-500", medium: "bg-amber-100 text-amber-700",
  high: "bg-orange-100 text-orange-700", urgent: "bg-red-100 text-red-700",
};

export default function Support() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const { toast } = useToast();
  const { t } = useI18n();

  const STATUS_STYLE: Record<string, { cls: string; label: string; icon: React.ElementType }> = {
    open:        { cls: "bg-red-100 text-red-700",         label: t("support_status_open"),        icon: AlertCircle },
    in_progress: { cls: "bg-blue-100 text-blue-700",       label: t("support_status_in_progress"), icon: Clock },
    resolved:    { cls: "bg-emerald-100 text-emerald-700", label: t("support_status_resolved"),    icon: CheckCircle2 },
    closed:      { cls: "bg-gray-100 text-gray-500",       label: t("support_status_closed"),      icon: CheckCircle2 },
  };

  const [createOpen, setCreateOpen] = useState(false);
  const [selected, setSelected] = useState<Ticket | null>(null);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [form, setForm] = useState({ subject: "", message: "", priority: "medium", category: "general" });

  const { data: tickets = [], isLoading } = useQuery<Ticket[]>({
    queryKey: ["my-tickets"],
    queryFn: () => apiFetch("/support/tickets"),
    enabled: !!user,
  });

  const createTicket = useMutation({
    mutationFn: (data: typeof form) =>
      apiFetch("/support/tickets", { method: "POST", body: JSON.stringify(data) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["my-tickets"] });
      toast({ title: "Support ticket submitted", description: "Our team will respond shortly." });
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
        <h2 className="text-xl font-bold text-gray-700 mb-2">{t("support_sign_in_required")}</h2>
        <p className="text-gray-400 text-sm">{t("support_login_desc")}</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t("support_center")}</h1>
          <p className="text-sm text-gray-400 mt-0.5">{t("support_center_desc")}</p>
        </div>
        <Button onClick={() => setCreateOpen(true)} className="bg-orange-500 hover:bg-orange-600 gap-2">
          <Plus className="w-4 h-4" /> {t("support_new_ticket")}
        </Button>
      </div>

      {/* Ticket detail view */}
      {selected ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col" style={{ height: 580 }}>
          {/* Detail header */}
          <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-3 shrink-0">
            <button onClick={() => setSelected(null)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-gray-900 truncate">{selected.subject}</p>
              <div className="flex items-center gap-2 mt-0.5">
                <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_STYLE[selectedStatus]?.cls ?? ""}`}>
                  {STATUS_STYLE[selectedStatus]?.label ?? selectedStatus.replace("_", " ")}
                </span>
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${PRIORITY_CLS[selected.priority]}`}>
                  {selected.priority}
                </span>
                <span className="text-xs text-gray-400 ml-auto flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {new Date(selected.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
          {/* Thread */}
          <div className="flex-1 min-h-0">
            <TicketThread
              ticketId={selected.id}
              currentUserId={user.id}
              currentUserName={user.name ?? "You"}
              currentUserRole={user.role}
              ticketStatus={selectedStatus}
            />
          </div>
        </div>
      ) : (
        /* Ticket list */
        <div>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => <div key={i} className="h-24 bg-gray-100 animate-pulse rounded-xl" />)}
            </div>
          ) : tickets.length === 0 ? (
            <div className="text-center py-20">
              <LifeBuoy className="w-14 h-14 text-gray-200 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-600 mb-1">{t("support_no_tickets")}</h3>
              <p className="text-gray-400 text-sm mb-6">{t("support_no_tickets_desc")}</p>
              <Button onClick={() => setCreateOpen(true)} className="bg-orange-500 hover:bg-orange-600 gap-2">
                <Plus className="w-4 h-4" /> {t("support_create_first")}
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {tickets.map((ticket) => {
                const st = STATUS_STYLE[ticket.status] ?? STATUS_STYLE.open;
                const StatusIcon = st.icon;
                return (
                  <button
                    key={ticket.id}
                    onClick={() => openTicket(ticket)}
                    className="w-full text-left bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md hover:border-orange-200 transition-all p-5"
                  >
                    <div className="flex items-start gap-4">
                      <div className={`p-2 rounded-xl shrink-0 ${st.cls.includes("red") ? "bg-red-50" : st.cls.includes("blue") ? "bg-blue-50" : "bg-emerald-50"}`}>
                        <StatusIcon className={`w-4 h-4 ${st.cls.includes("red") ? "text-red-500" : st.cls.includes("blue") ? "text-blue-500" : "text-emerald-500"}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <p className="font-semibold text-gray-800 truncate">{ticket.subject}</p>
                          <span className={`text-xs font-medium px-2 py-0.5 rounded-full shrink-0 ${st.cls}`}>{st.label}</span>
                        </div>
                        <p className="text-sm text-gray-500 truncate mb-2">{ticket.message}</p>
                        <div className="flex items-center gap-3 text-xs text-gray-400">
                          <span className={`font-medium px-1.5 py-0.5 rounded-full capitalize ${PRIORITY_CLS[ticket.priority]}`}>{ticket.priority}</span>
                          <span className="capitalize">{ticket.category}</span>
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

      {/* Create ticket dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader><DialogTitle>{t("support_create_title")}</DialogTitle></DialogHeader>
          <div className="space-y-4 pt-1">
            <div className="space-y-1.5">
              <Label>{t("support_subject_label")}</Label>
              <Input value={form.subject} onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))} placeholder={t("support_subject_ph")} />
            </div>
            <div className="space-y-1.5">
              <Label>{t("support_message_label")}</Label>
              <Textarea value={form.message} onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))} placeholder={t("support_message_ph")} rows={4} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>{t("support_priority_label")}</Label>
                <Select value={form.priority} onValueChange={(v) => setForm((f) => ({ ...f, priority: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">{t("support_prio_low")}</SelectItem>
                    <SelectItem value="medium">{t("support_prio_medium")}</SelectItem>
                    <SelectItem value="high">{t("support_prio_high")}</SelectItem>
                    <SelectItem value="urgent">{t("support_prio_urgent")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>{t("support_category_label")}</Label>
                <Select value={form.category} onValueChange={(v) => setForm((f) => ({ ...f, category: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">{t("support_cat_general")}</SelectItem>
                    <SelectItem value="billing">{t("support_cat_billing")}</SelectItem>
                    <SelectItem value="technical">{t("support_cat_technical")}</SelectItem>
                    <SelectItem value="account">{t("support_cat_account")}</SelectItem>
                    <SelectItem value="order">{t("support_cat_order")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button onClick={() => createTicket.mutate(form)} disabled={createTicket.isPending || !form.subject || !form.message} className="w-full bg-orange-500 hover:bg-orange-600 gap-2">
              <Send className="w-4 h-4" />
              {createTicket.isPending ? t("support_submitting") : t("support_submit_ticket")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
