import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import {
  Mail, Search, UserCheck, UserX, Trash2, Download, RefreshCw,
  Send, Users, ShoppingBag, Store, Link2, Globe, Eye, ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
const token = () => localStorage.getItem("token") ?? "";
const h = () => ({ "Content-Type": "application/json", Authorization: `Bearer ${token()}` });

type Subscriber = {
  id: number;
  email: string;
  active: boolean;
  subscribed_at: string;
  unsubscribed_at: string | null;
};

type Audience = "subscribers" | "buyers" | "sellers" | "affiliates" | "all_users";

const AUDIENCES: { value: Audience; label: string; desc: string; icon: React.ReactNode; color: string }[] = [
  { value: "subscribers", label: "Newsletter Subscribers", desc: "People who opted in via the footer form", icon: <Mail className="w-4 h-4" />, color: "bg-orange-50 border-orange-200 text-orange-700" },
  { value: "buyers", label: "Active Buyers", desc: "All active buyer accounts", icon: <ShoppingBag className="w-4 h-4" />, color: "bg-blue-50 border-blue-200 text-blue-700" },
  { value: "sellers", label: "Active Sellers", desc: "All active seller accounts", icon: <Store className="w-4 h-4" />, color: "bg-violet-50 border-violet-200 text-violet-700" },
  { value: "affiliates", label: "Affiliate Marketers", desc: "Active affiliate partners", icon: <Link2 className="w-4 h-4" />, color: "bg-emerald-50 border-emerald-200 text-emerald-700" },
  { value: "all_users", label: "All Active Users", desc: "Every active account on the platform", icon: <Globe className="w-4 h-4" />, color: "bg-gray-50 border-gray-200 text-gray-700" },
];

export default function AdminNewsletter() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [tab, setTab] = useState<"compose" | "subscribers">("compose");

  // ── Subscriber management state ─────────────────────────────────────────
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "inactive">("all");
  const [deleteTarget, setDeleteTarget] = useState<Subscriber | null>(null);

  // ── Compose state ────────────────────────────────────────────────────────
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [audience, setAudience] = useState<Audience>("subscribers");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [sendConfirmOpen, setSendConfirmOpen] = useState(false);

  // ── Queries ──────────────────────────────────────────────────────────────
  const { data: subscribers = [], isLoading, refetch } = useQuery<Subscriber[]>({
    queryKey: ["admin-newsletter-subscribers"],
    queryFn: () => fetch(`${BASE}/api/admin/newsletter-subscribers`, { headers: h() }).then(r => r.json()),
  });

  const { data: audienceCount } = useQuery<{ count: number }>({
    queryKey: ["newsletter-audience-count", audience],
    queryFn: () =>
      fetch(`${BASE}/api/admin/newsletter/audience-count?audience=${audience}`, { headers: h() }).then(r => r.json()),
    staleTime: 30_000,
  });

  // ── Mutations ────────────────────────────────────────────────────────────
  const toggleMutation = useMutation({
    mutationFn: ({ id, active }: { id: number; active: boolean }) =>
      fetch(`${BASE}/api/admin/newsletter-subscribers/${id}`, {
        method: "PATCH", headers: h(), body: JSON.stringify({ active }),
      }).then(r => { if (!r.ok) throw new Error("Failed"); return r.json(); }),
    onSuccess: (_data, { active }) => {
      qc.invalidateQueries({ queryKey: ["admin-newsletter-subscribers"] });
      toast({ title: active ? "Subscriber re-activated" : "Subscriber deactivated" });
    },
    onError: () => toast({ title: "Error", description: "Could not update subscriber.", variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) =>
      fetch(`${BASE}/api/admin/newsletter-subscribers/${id}`, {
        method: "DELETE", headers: h(),
      }).then(r => { if (!r.ok) throw new Error("Failed"); return r.json(); }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-newsletter-subscribers"] });
      setDeleteTarget(null);
      toast({ title: "Subscriber deleted" });
    },
    onError: () => toast({ title: "Error", description: "Could not delete subscriber.", variant: "destructive" }),
  });

  const sendMutation = useMutation({
    mutationFn: () =>
      fetch(`${BASE}/api/admin/newsletter/send`, {
        method: "POST", headers: h(),
        body: JSON.stringify({ subject, body, audience }),
      }).then(async r => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.error ?? "Send failed");
        return data as { sent: number; failed: number; total: number };
      }),
    onSuccess: (data) => {
      setSendConfirmOpen(false);
      toast({
        title: `Newsletter sent to ${data.sent} recipient${data.sent !== 1 ? "s" : ""}`,
        description: data.failed > 0 ? `${data.failed} delivery failures — check email provider config.` : "All emails dispatched successfully.",
      });
      setSubject("");
      setBody("");
    },
    onError: (err: Error) => {
      setSendConfirmOpen(false);
      toast({ title: "Send failed", description: err.message, variant: "destructive" });
    },
  });

  // ── Helpers ──────────────────────────────────────────────────────────────
  const filtered = subscribers.filter(s => {
    const matchSearch = s.email.toLowerCase().includes(search.toLowerCase());
    const matchFilter =
      filter === "all" || (filter === "active" && s.active) || (filter === "inactive" && !s.active);
    return matchSearch && matchFilter;
  });

  const activeCount = subscribers.filter(s => s.active).length;
  const inactiveCount = subscribers.filter(s => !s.active).length;
  const selectedAudience = AUDIENCES.find(a => a.value === audience)!;
  const canSend = subject.trim().length > 0 && body.trim().length > 0;

  function exportCsv() {
    const active = subscribers.filter(s => s.active);
    const csv = ["Email,Subscribed At", ...active.map(s =>
      `${s.email},${new Date(s.subscribed_at).toLocaleDateString()}`
    )].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "newsletter-subscribers.csv"; a.click();
    URL.revokeObjectURL(url);
  }

  // ── Preview HTML ─────────────────────────────────────────────────────────
  const previewHtml = `<!DOCTYPE html><html><body style="margin:0;padding:24px;background:#f5f5f5;font-family:Arial,sans-serif">
<table width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08)">
<tr><td style="background:linear-gradient(135deg,#f97316,#fb923c);padding:24px 32px;text-align:center">
<h1 style="color:#fff;margin:0;font-size:24px;font-weight:800">NekSell</h1>
</td></tr>
<tr><td style="padding:32px 36px">
${body.split("\n\n").map(p => `<p style="color:#374151;font-size:15px;line-height:1.7;margin:0 0 16px">${p.replace(/\n/g, "<br/>")}</p>`).join("")}
</td></tr>
<tr><td style="background:#f9fafb;padding:16px;text-align:center">
<p style="color:#9ca3af;font-size:12px;margin:0">© 2025 NekSell Marketplace</p>
</td></tr>
</table></body></html>`;

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-orange-100 rounded-lg">
            <Mail className="w-5 h-5 text-orange-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Newsletter</h1>
            <p className="text-sm text-gray-500">Compose campaigns and manage subscribers</p>
          </div>
        </div>

        {/* Stats pills */}
        <div className="flex gap-3 text-sm">
          <span className="bg-gray-100 px-3 py-1.5 rounded-full font-medium text-gray-700">{subscribers.length} total</span>
          <span className="bg-emerald-100 px-3 py-1.5 rounded-full font-medium text-emerald-700">{activeCount} active</span>
          <span className="bg-gray-100 px-3 py-1.5 rounded-full font-medium text-gray-400">{inactiveCount} unsub</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 w-fit">
        {([
          { id: "compose", label: "Compose & Send", icon: <Send className="w-3.5 h-3.5" /> },
          { id: "subscribers", label: "Subscribers", icon: <Users className="w-3.5 h-3.5" /> },
        ] as const).map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              tab === t.id ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {t.icon}{t.label}
          </button>
        ))}
      </div>

      {/* ── COMPOSE TAB ───────────────────────────────────────────────────── */}
      {tab === "compose" && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

          {/* Left: form */}
          <div className="lg:col-span-3 space-y-5">
            {/* Subject */}
            <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
              <h2 className="font-semibold text-gray-900 text-sm uppercase tracking-wider">Message</h2>
              <div className="space-y-1.5">
                <Label htmlFor="subject" className="text-sm font-medium text-gray-700">Subject line</Label>
                <Input
                  id="subject"
                  value={subject}
                  onChange={e => setSubject(e.target.value)}
                  placeholder="e.g. Exclusive deals just for you 🎉"
                  className="font-medium"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="body" className="text-sm font-medium text-gray-700">Email body</Label>
                <p className="text-xs text-gray-400">Write in plain text — separate paragraphs with a blank line. HTML is also supported.</p>
                <Textarea
                  id="body"
                  value={body}
                  onChange={e => setBody(e.target.value)}
                  placeholder={`Hi there,\n\nWe have exciting news to share with you...\n\nThanks,\nThe NekSell Team`}
                  rows={12}
                  className="font-mono text-sm resize-y"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!body.trim()}
                  onClick={() => setPreviewOpen(true)}
                >
                  <Eye className="w-4 h-4 mr-1.5" />
                  Preview email
                </Button>
              </div>
            </div>
          </div>

          {/* Right: audience + send */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-3">
              <h2 className="font-semibold text-gray-900 text-sm uppercase tracking-wider">Audience</h2>
              <div className="space-y-2">
                {AUDIENCES.map(a => (
                  <button
                    key={a.value}
                    onClick={() => setAudience(a.value)}
                    className={`w-full text-left px-3.5 py-3 rounded-lg border transition-all flex items-start gap-3 ${
                      audience === a.value
                        ? `${a.color} ring-2 ring-offset-1 ring-current`
                        : "border-gray-200 hover:border-gray-300 bg-white"
                    }`}
                  >
                    <span className={`mt-0.5 ${audience === a.value ? "" : "text-gray-400"}`}>{a.icon}</span>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm leading-tight">{a.label}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{a.desc}</p>
                    </div>
                    {audience === a.value && <ChevronRight className="w-4 h-4 mt-0.5 shrink-0" />}
                  </button>
                ))}
              </div>

              {/* Recipient count */}
              <div className="bg-gray-50 rounded-lg px-4 py-3 flex items-center justify-between">
                <span className="text-sm text-gray-600">Estimated recipients</span>
                <span className="text-lg font-bold text-gray-900">
                  {audienceCount?.count ?? "—"}
                </span>
              </div>

              {/* Send button */}
              <Button
                className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold"
                disabled={!canSend || sendMutation.isPending}
                onClick={() => setSendConfirmOpen(true)}
              >
                <Send className="w-4 h-4 mr-2" />
                {sendMutation.isPending ? "Sending…" : "Send Newsletter"}
              </Button>

              {!canSend && (
                <p className="text-xs text-gray-400 text-center">
                  {!subject.trim() ? "Add a subject line to continue" : "Add email body content to continue"}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── SUBSCRIBERS TAB ───────────────────────────────────────────────── */}
      {tab === "subscribers" && (
        <>
          {/* Filters */}
          <div className="flex gap-3 flex-wrap">
            <div className="relative flex-1 min-w-48">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search by email…"
                className="pl-9"
              />
            </div>
            <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
              {(["all", "active", "inactive"] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors capitalize ${
                    filter === f ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-700"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              <RefreshCw className="w-4 h-4 mr-1.5" />
              Refresh
            </Button>
            <Button variant="outline" size="sm" onClick={exportCsv} disabled={activeCount === 0}>
              <Download className="w-4 h-4 mr-1.5" />
              Export CSV
            </Button>
          </div>

          {/* Table */}
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            {isLoading ? (
              <div className="py-16 text-center text-gray-400">Loading…</div>
            ) : filtered.length === 0 ? (
              <div className="py-16 text-center">
                <Mail className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 font-medium">No subscribers found</p>
                <p className="text-gray-400 text-sm mt-1">
                  {search ? "Try a different search term" : "Subscribers will appear here once users sign up"}
                </p>
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Email</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Subscribed</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Unsubscribed</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filtered.map(s => (
                    <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 font-medium text-gray-800">{s.email}</td>
                      <td className="px-4 py-3">
                        {s.active ? (
                          <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-0">Active</Badge>
                        ) : (
                          <Badge className="bg-gray-100 text-gray-500 hover:bg-gray-100 border-0">Unsubscribed</Badge>
                        )}
                      </td>
                      <td className="px-4 py-3 text-gray-500">
                        {new Date(s.subscribed_at).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })}
                      </td>
                      <td className="px-4 py-3 text-gray-400">
                        {s.unsubscribed_at
                          ? new Date(s.unsubscribed_at).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })
                          : "—"}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            variant="ghost" size="sm"
                            onClick={() => toggleMutation.mutate({ id: s.id, active: !s.active })}
                            disabled={toggleMutation.isPending}
                            className="h-7 px-2 text-xs"
                          >
                            {s.active ? (
                              <><UserX className="w-3.5 h-3.5 mr-1 text-amber-500" />Deactivate</>
                            ) : (
                              <><UserCheck className="w-3.5 h-3.5 mr-1 text-emerald-500" />Re-activate</>
                            )}
                          </Button>
                          <Button
                            variant="ghost" size="sm"
                            onClick={() => setDeleteTarget(s)}
                            className="h-7 px-2 text-xs text-red-500 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          <p className="text-xs text-gray-400 text-center">
            Showing {filtered.length} of {subscribers.length} subscriber{subscribers.length !== 1 ? "s" : ""}
          </p>
        </>
      )}

      {/* ── EMAIL PREVIEW MODAL ──────────────────────────────────────────── */}
      <AlertDialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <AlertDialogContent className="max-w-2xl max-h-[85vh] flex flex-col">
          <AlertDialogHeader className="shrink-0">
            <AlertDialogTitle>Email Preview</AlertDialogTitle>
            <AlertDialogDescription>
              Subject: <strong>{subject || "(no subject)"}</strong>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex-1 overflow-auto rounded-lg border border-gray-200 bg-gray-50 mt-2">
            <iframe
              srcDoc={previewHtml}
              className="w-full min-h-80"
              style={{ height: "480px" }}
              title="Email preview"
              sandbox="allow-same-origin"
            />
          </div>
          <AlertDialogFooter className="shrink-0 mt-3">
            <AlertDialogCancel>Close</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* ── SEND CONFIRMATION ─────────────────────────────────────────────── */}
      <AlertDialog open={sendConfirmOpen} onOpenChange={setSendConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Send newsletter?</AlertDialogTitle>
            <AlertDialogDescription className="space-y-2">
              <span className="block">
                You're about to send <strong>"{subject}"</strong> to{" "}
                <strong>{audienceCount?.count ?? "…"} recipients</strong> ({selectedAudience.label}).
              </span>
              <span className="block text-amber-600 font-medium">This cannot be undone.</span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={sendMutation.isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => sendMutation.mutate()}
              disabled={sendMutation.isPending}
              className="bg-orange-500 hover:bg-orange-600"
            >
              {sendMutation.isPending ? "Sending…" : `Send to ${audienceCount?.count ?? "?"} recipients`}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* ── DELETE CONFIRMATION ───────────────────────────────────────────── */}
      <AlertDialog open={!!deleteTarget} onOpenChange={open => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete subscriber?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove <strong>{deleteTarget?.email}</strong> from the newsletter list.
              They can re-subscribe from the website at any time.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
