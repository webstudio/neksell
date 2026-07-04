import { useState } from "react";
import {
  useAdminListSellers, useAdminApproveSeller, useAdminRejectSeller,
  useAdminGetSeller, useAdminSendSellerMessage,
  useAdminApproveSellerDocuments, useAdminRejectSellerDocuments,
  getAdminListSellersQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import {
  CheckCircle, XCircle, Star, Search, Eye, Mail,
  User, Building2, MapPin, ShieldCheck, CreditCard, X, Send,
  FileText, Clock, AlertTriangle,
} from "lucide-react";

const STATUS_COLOR: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700",
  active: "bg-emerald-100 text-emerald-700",
  suspended: "bg-red-100 text-red-700",
};

const STATUS_LABEL: Record<string, string> = {
  pending: "Pending",
  active: "Active",
  suspended: "Suspended",
};

function DocumentsReviewPanel({ sellerId }: { sellerId: number }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [reason, setReason] = useState("");
  const [showReject, setShowReject] = useState(false);

  const { data: seller } = useAdminGetSeller(sellerId, {
    query: { queryKey: ["admin-seller-detail", sellerId] },
  });

  const approveDocs = useAdminApproveSellerDocuments({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["admin-seller-detail", sellerId] });
        queryClient.invalidateQueries({ queryKey: getAdminListSellersQueryKey() });
        toast({ title: "Documents approved" });
      },
    },
  });
  const rejectDocs = useAdminRejectSellerDocuments({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["admin-seller-detail", sellerId] });
        queryClient.invalidateQueries({ queryKey: getAdminListSellersQueryKey() });
        toast({ title: "Documents rejected" });
        setShowReject(false);
        setReason("");
      },
    },
  });

  if (!seller) return null;
  const documents = (seller as any).documents ?? [];
  const docsStatus = (seller as any).documents_status ?? "not_submitted";

  return (
    <div className="space-y-2">
      <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Verification</h4>
      <div className="bg-gray-50 rounded-xl p-4 space-y-3">
        <div className="flex items-center gap-4 text-sm">
          <span className={`flex items-center gap-1.5 ${(seller as any).email_verified ? "text-emerald-600" : "text-gray-400"}`}>
            <CheckCircle className="w-3.5 h-3.5" /> Email {(seller as any).email_verified ? "verified" : "unverified"}
          </span>
          <span className={`flex items-center gap-1.5 ${(seller as any).phone_verified ? "text-emerald-600" : "text-gray-400"}`}>
            <CheckCircle className="w-3.5 h-3.5" /> Phone {(seller as any).phone_verified ? "verified" : "unverified"}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-gray-400" /> Company Documents
          </span>
          {docsStatus === "approved" && (
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">Approved</span>
          )}
          {docsStatus === "pending" && (
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 flex items-center gap-1">
              <Clock className="w-3 h-3" /> Pending Review
            </span>
          )}
          {docsStatus === "rejected" && (
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-red-100 text-red-700">Rejected</span>
          )}
          {docsStatus === "not_submitted" && (
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">Not Submitted</span>
          )}
        </div>

        {documents.length > 0 && (
          <div className="space-y-1.5">
            {documents.map((doc: any, i: number) => (
              <a
                key={i}
                href={doc.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 text-sm text-blue-600 hover:underline"
              >
                <FileText className="w-3.5 h-3.5" /> {doc.filename}
              </a>
            ))}
          </div>
        )}

        {docsStatus === "rejected" && (seller as any).documents_rejection_reason && (
          <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg p-3">
            <AlertTriangle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
            <p className="text-sm text-red-700">{(seller as any).documents_rejection_reason}</p>
          </div>
        )}

        {docsStatus === "pending" && (
          <div className="space-y-2">
            <div className="flex gap-2">
              <button
                onClick={() => approveDocs.mutate({ id: sellerId })}
                disabled={approveDocs.isPending}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-emerald-600 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors disabled:opacity-50"
              >
                <CheckCircle className="w-3.5 h-3.5" /> Approve Documents
              </button>
              <button
                onClick={() => setShowReject((v) => !v)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 transition-colors"
              >
                <XCircle className="w-3.5 h-3.5" /> Reject Documents
              </button>
            </div>
            {showReject && (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Reason for rejection..."
                  className="flex-1 px-3 py-2 text-sm rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-red-300 bg-white"
                />
                <button
                  onClick={() => rejectDocs.mutate({ id: sellerId, data: { reason } })}
                  disabled={rejectDocs.isPending || !reason.trim()}
                  className="px-4 py-2 rounded-lg text-sm font-medium bg-red-500 text-white hover:bg-red-600 disabled:opacity-50 transition-colors"
                >
                  Confirm
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function SellerProfilePanel({
  sellerId,
  onClose,
  onApprove,
  onReject,
  isPendingApprove,
  isPendingReject,
}: {
  sellerId: number;
  onClose: () => void;
  onApprove: (id: number) => void;
  onReject: (id: number) => void;
  isPendingApprove: boolean;
  isPendingReject: boolean;
}) {
  const { data: seller, isLoading } = useAdminGetSeller(sellerId, {
    query: { queryKey: ["admin-seller-detail", sellerId] },
  });
  const { toast } = useToast();
  const [showMsg, setShowMsg] = useState(false);
  const [subject, setSubject] = useState("");
  const [messageBody, setMessageBody] = useState("");

  const sendMsg = useAdminSendSellerMessage({
    mutation: {
      onSuccess: () => {
        toast({ title: "Message sent", description: "The seller will see it in their support inbox." });
        setShowMsg(false);
        setSubject("");
        setMessageBody("");
      },
      onError: () => toast({ title: "Failed to send message", variant: "destructive" }),
    },
  });

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />

      {/* Panel */}
      <div className="relative w-full max-w-lg bg-white shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">Seller Profile</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {isLoading ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="w-8 h-8 rounded-full border-2 border-orange-500 border-t-transparent animate-spin" />
          </div>
        ) : !seller ? (
          <div className="flex-1 flex items-center justify-center text-gray-400">Failed to load seller</div>
        ) : (
          <div className="flex-1 overflow-y-auto">
            {/* Banner + Logo */}
            <div className="relative h-32 bg-gradient-to-br from-orange-100 to-orange-200 shrink-0">
              {seller.banner_url && (
                <img src={seller.banner_url} alt="banner" className="absolute inset-0 w-full h-full object-cover" />
              )}
              <div className="absolute -bottom-8 left-6">
                {seller.logo_url ? (
                  <img
                    src={seller.logo_url}
                    alt={seller.business_name}
                    className="w-16 h-16 rounded-2xl object-cover border-4 border-white shadow"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-2xl bg-orange-500 text-white text-2xl font-bold flex items-center justify-center border-4 border-white shadow">
                    {seller.business_name.charAt(0)}
                  </div>
                )}
              </div>
            </div>

            <div className="px-6 pt-12 pb-6 space-y-6">
              {/* Business name + badges */}
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-xl font-bold text-gray-900">{seller.business_name}</h3>
                  {seller.verified && (
                    <span className="flex items-center gap-1 text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full font-medium">
                      <ShieldCheck className="w-3 h-3" /> Verified
                    </span>
                  )}
                  {!seller.verified && (
                    <span className="flex items-center gap-1 text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full font-medium">
                      Non-Verified
                    </span>
                  )}
                  {seller.is_featured && (
                    <span className="flex items-center gap-1 text-xs text-yellow-600 bg-yellow-50 px-2 py-0.5 rounded-full font-medium">
                      <Star className="w-3 h-3 fill-yellow-500" /> Featured
                    </span>
                  )}
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLOR[seller.status] ?? "bg-gray-100 text-gray-500"}`}>
                    {STATUS_LABEL[seller.status] ?? seller.status}
                  </span>
                </div>
                {seller.business_description && (
                  <p className="text-sm text-gray-500 mt-1 leading-relaxed">{seller.business_description}</p>
                )}
              </div>

              {/* Stats row */}
              <div className="grid grid-cols-4 gap-3">
                {[
                  { label: "Rating", value: seller.rating.toFixed(1) },
                  { label: "Sales", value: seller.total_sales.toLocaleString() },
                  { label: "Products", value: seller.total_products.toLocaleString() },
                  { label: "Reviews", value: seller.review_count.toLocaleString() },
                ].map(({ label, value }) => (
                  <div key={label} className="bg-gray-50 rounded-xl p-3 text-center">
                    <p className="text-lg font-bold text-gray-900">{value}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{label}</p>
                  </div>
                ))}
              </div>

              {/* Account owner */}
              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Account Owner</h4>
                <div className="bg-gray-50 rounded-xl p-4 space-y-2.5">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center shrink-0">
                      <User className="w-4 h-4 text-orange-500" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-800">{seller.user_name}</p>
                      <p className="text-xs text-gray-400">User ID #{seller.user_id}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
                      <Mail className="w-4 h-4 text-blue-500" />
                    </div>
                    <p className="text-sm text-gray-700">{seller.user_email}</p>
                  </div>
                  {seller.user_phone && (
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-green-50 flex items-center justify-center shrink-0">
                        <span className="text-green-500 text-xs font-bold">☎</span>
                      </div>
                      <p className="text-sm text-gray-700">{seller.user_phone}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Business details */}
              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Business Details</h4>
                <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                  {seller.country_code && (
                    <div className="flex items-center gap-3">
                      <MapPin className="w-4 h-4 text-gray-400 shrink-0" />
                      <span className="text-sm text-gray-700">Country: <strong>{seller.country_code}</strong></span>
                    </div>
                  )}
                  {seller.business_type && (
                    <div className="flex items-center gap-3">
                      <Building2 className="w-4 h-4 text-gray-400 shrink-0" />
                      <span className="text-sm text-gray-700">Type: <strong className="capitalize">{seller.business_type}</strong></span>
                    </div>
                  )}
                  {seller.tax_id && (
                    <div className="flex items-center gap-3">
                      <CreditCard className="w-4 h-4 text-gray-400 shrink-0" />
                      <span className="text-sm text-gray-700">Tax ID: <strong>{seller.tax_id}</strong></span>
                    </div>
                  )}
                  {seller.membership_plan && (
                    <div className="flex items-center gap-3">
                      <Star className="w-4 h-4 text-gray-400 shrink-0" />
                      <span className="text-sm text-gray-700">Plan: <strong className="capitalize">{seller.membership_plan}</strong></span>
                    </div>
                  )}
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-gray-400 w-4 shrink-0">%</span>
                    <span className="text-sm text-gray-700">Affiliate commission: <strong>{seller.affiliate_commission_rate}%</strong></span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-gray-400 shrink-0">📅</span>
                    <span className="text-sm text-gray-700">
                      Joined: <strong>{new Date(seller.joined_at).toLocaleDateString()}</strong>
                    </span>
                  </div>
                </div>
              </div>

              {/* Document verification */}
              <DocumentsReviewPanel sellerId={sellerId} />

              {/* Send message inline form */}
              {showMsg && (
                <div className="border border-orange-200 rounded-xl p-4 space-y-3 bg-orange-50">
                  <h4 className="text-sm font-semibold text-gray-800">Send Message to Seller</h4>
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">Subject</label>
                    <input
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="e.g. Policy reminder, Account review..."
                      className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">Message</label>
                    <textarea
                      value={messageBody}
                      onChange={(e) => setMessageBody(e.target.value)}
                      rows={4}
                      placeholder="Type your message to the seller..."
                      className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-300 bg-white resize-none"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => sendMsg.mutate({ id: sellerId, data: { subject, message: messageBody } })}
                      disabled={!subject.trim() || !messageBody.trim() || sendMsg.isPending}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium bg-orange-500 text-white hover:bg-orange-600 disabled:opacity-50 transition-colors"
                    >
                      <Send className="w-3.5 h-3.5" />
                      {sendMsg.isPending ? "Sending…" : "Send"}
                    </button>
                    <button
                      onClick={() => { setShowMsg(false); setSubject(""); setMessageBody(""); }}
                      className="px-4 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Footer actions */}
        {seller && (
          <div className="px-6 py-4 border-t border-gray-100 flex items-center gap-2 bg-white">
            {!showMsg && (
              <button
                onClick={() => setShowMsg(true)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium text-orange-600 bg-orange-50 hover:bg-orange-100 border border-orange-200 transition-colors"
              >
                <Mail className="w-4 h-4" />
                Send Message
              </button>
            )}
            {seller.status === "pending" && (
              <>
                <button
                  onClick={() => onApprove(seller.id)}
                  disabled={isPendingApprove}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium text-emerald-600 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors disabled:opacity-50"
                >
                  <CheckCircle className="w-4 h-4" /> Activate
                </button>
                <button
                  onClick={() => onReject(seller.id)}
                  disabled={isPendingReject}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 transition-colors disabled:opacity-50"
                >
                  <XCircle className="w-4 h-4" /> Suspend
                </button>
              </>
            )}
            {seller.status === "active" && (
              <button
                onClick={() => onReject(seller.id)}
                disabled={isPendingReject}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 transition-colors disabled:opacity-50"
              >
                <XCircle className="w-4 h-4" /> Suspend
              </button>
            )}
            {seller.status === "suspended" && (
              <button
                onClick={() => onApprove(seller.id)}
                disabled={isPendingApprove}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium text-emerald-600 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors disabled:opacity-50"
              >
                <CheckCircle className="w-4 h-4" /> Reactivate
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminSellers() {
  const [statusFilter, setStatusFilter] = useState("pending");
  const [verifiedFilter, setVerifiedFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const params: Record<string, string> = {};
  if (statusFilter !== "all") params.status = statusFilter;
  if (verifiedFilter !== "all") params.verified = verifiedFilter;
  const { data, isLoading } = useAdminListSellers(params, {
    query: { queryKey: getAdminListSellersQueryKey(params) },
  });

  const approve = useAdminApproveSeller({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getAdminListSellersQueryKey(params) });
        if (selectedId) queryClient.invalidateQueries({ queryKey: ["admin-seller-detail", selectedId] });
        toast({ title: "Seller activated" });
      },
    },
  });
  const reject = useAdminRejectSeller({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getAdminListSellersQueryKey(params) });
        if (selectedId) queryClient.invalidateQueries({ queryKey: ["admin-seller-detail", selectedId] });
        toast({ title: "Seller status updated" });
      },
    },
  });

  const sellers = (data?.sellers ?? []).filter(
    (s) => !search || s.business_name.toLowerCase().includes(search.toLowerCase())
  );
  const total = data?.total ?? 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Sellers</h1>
        <p className="text-sm text-gray-400 mt-0.5">{total} sellers · manage seller status and verification</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-100 p-4 flex flex-col gap-3 shadow-sm">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by business name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-300"
            />
          </div>
          <div className="flex gap-2">
            {["pending", "active", "suspended", "all"].map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  statusFilter === s
                    ? "bg-orange-500 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {s === "all" ? "All" : STATUS_LABEL[s]}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Verification:</span>
          {[
            { key: "all", label: "All" },
            { key: "true", label: "Verified" },
            { key: "false", label: "Non-Verified" },
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setVerifiedFilter(key)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                verifiedFilter === key
                  ? "bg-blue-500 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Seller cards */}
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 bg-gray-100 animate-pulse rounded-xl" />
          ))}
        </div>
      ) : sellers.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-16 text-center shadow-sm">
          <p className="text-gray-400 font-medium">No sellers found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {sellers.map((seller) => (
            <div
              key={seller.id}
              className="bg-white rounded-xl border border-gray-100 p-5 flex items-center gap-4 shadow-sm hover:border-gray-200 transition-colors"
            >
              {/* Logo */}
              {seller.logo_url ? (
                <img
                  src={seller.logo_url}
                  alt={seller.business_name}
                  className="w-12 h-12 rounded-xl object-cover shrink-0 border border-gray-100"
                />
              ) : (
                <div className="w-12 h-12 rounded-xl bg-orange-100 text-orange-500 font-bold text-lg flex items-center justify-center shrink-0">
                  {seller.business_name.charAt(0)}
                </div>
              )}

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    onClick={() => setSelectedId(seller.id)}
                    className="font-semibold text-gray-800 hover:text-orange-600 transition-colors truncate"
                  >
                    {seller.business_name}
                  </button>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_COLOR[seller.status] ?? "bg-gray-100 text-gray-500"}`}>
                    {STATUS_LABEL[seller.status] ?? seller.status}
                  </span>
                  {seller.verified ? (
                    <span className="flex items-center gap-1 text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full font-medium">
                      <ShieldCheck className="w-3 h-3" /> Verified
                    </span>
                  ) : (
                    <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full font-medium">
                      Non-Verified
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-4 text-sm text-gray-400 mt-1 flex-wrap">
                  <span className="flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                    {(seller.rating ?? 0).toFixed(1)}
                  </span>
                  <span>{seller.total_products} products</span>
                  <span>{seller.total_sales} sales</span>
                  {seller.business_description && (
                    <span className="truncate max-w-xs hidden sm:block">{seller.business_description}</span>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 shrink-0">
                {/* View profile button */}
                <button
                  onClick={() => setSelectedId(seller.id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-gray-600 bg-gray-50 hover:bg-gray-100 border border-gray-200 transition-colors"
                >
                  <Eye className="w-4 h-4" />
                  Profile
                </button>
                {seller.status === "pending" && (
                  <>
                    <button
                      onClick={() => approve.mutate({ id: seller.id })}
                      disabled={approve.isPending}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-emerald-600 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors disabled:opacity-50"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Activate
                    </button>
                    <button
                      onClick={() => reject.mutate({ id: seller.id })}
                      disabled={reject.isPending}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 transition-colors disabled:opacity-50"
                    >
                      <XCircle className="w-4 h-4" />
                      Suspend
                    </button>
                  </>
                )}
                {seller.status === "active" && (
                  <button
                    onClick={() => reject.mutate({ id: seller.id })}
                    disabled={reject.isPending}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 transition-colors disabled:opacity-50"
                  >
                    <XCircle className="w-4 h-4" />
                    Suspend
                  </button>
                )}
                {seller.status === "suspended" && (
                  <button
                    onClick={() => approve.mutate({ id: seller.id })}
                    disabled={approve.isPending}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-emerald-600 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors disabled:opacity-50"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Reactivate
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Profile slide-over */}
      {selectedId !== null && (
        <SellerProfilePanel
          sellerId={selectedId}
          onClose={() => setSelectedId(null)}
          onApprove={(id) => approve.mutate({ id })}
          onReject={(id) => reject.mutate({ id })}
          isPendingApprove={approve.isPending}
          isPendingReject={reject.isPending}
        />
      )}
    </div>
  );
}
