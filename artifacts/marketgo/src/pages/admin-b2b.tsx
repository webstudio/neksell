import { useState } from "react";
import {
  useAdminListB2bVendors, useAdminApproveB2bVendor, useAdminRejectB2bVendor,
  useAdminGetB2bVendor, useAdminApproveB2bVendorDocuments, useAdminRejectB2bVendorDocuments,
  getAdminListB2bVendorsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import {
  CheckCircle, XCircle, Search, Eye, Building2,
  ShieldCheck, X, FileText, Clock, AlertTriangle, MapPin, Briefcase,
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

function DocumentsReviewPanel({ vendorId }: { vendorId: number }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [reason, setReason] = useState("");
  const [showReject, setShowReject] = useState(false);

  const { data: vendor } = useAdminGetB2bVendor(vendorId, {
    query: { queryKey: ["admin-b2b-vendor-detail", vendorId] },
  });

  const approveDocs = useAdminApproveB2bVendorDocuments({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["admin-b2b-vendor-detail", vendorId] });
        queryClient.invalidateQueries({ queryKey: getAdminListB2bVendorsQueryKey() });
        toast({ title: "Documents approved" });
      },
    },
  });
  const rejectDocs = useAdminRejectB2bVendorDocuments({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["admin-b2b-vendor-detail", vendorId] });
        queryClient.invalidateQueries({ queryKey: getAdminListB2bVendorsQueryKey() });
        toast({ title: "Documents rejected" });
        setShowReject(false);
        setReason("");
      },
    },
  });

  if (!vendor) return null;
  const documents = (vendor as any).documents ?? [];
  const docsStatus = (vendor as any).documents_status ?? "not_submitted";

  return (
    <div className="space-y-2">
      <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Company Documents</h4>
      <div className="bg-gray-50 rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-gray-400" /> Verification Documents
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

        {docsStatus === "rejected" && (vendor as any).documents_rejection_reason && (
          <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg p-3">
            <AlertTriangle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
            <p className="text-sm text-red-700">{(vendor as any).documents_rejection_reason}</p>
          </div>
        )}

        {docsStatus === "pending" && (
          <div className="space-y-2">
            <div className="flex gap-2">
              <button
                onClick={() => approveDocs.mutate({ id: vendorId })}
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
                  onClick={() => rejectDocs.mutate({ id: vendorId, data: { reason } })}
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

function VendorProfilePanel({
  vendorId,
  onClose,
  onApprove,
  onReject,
  isPendingApprove,
  isPendingReject,
}: {
  vendorId: number;
  onClose: () => void;
  onApprove: (id: number) => void;
  onReject: (id: number) => void;
  isPendingApprove: boolean;
  isPendingReject: boolean;
}) {
  const { data: vendor, isLoading } = useAdminGetB2bVendor(vendorId, {
    query: { queryKey: ["admin-b2b-vendor-detail", vendorId] },
  });

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-white shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right duration-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">B2B Vendor Profile</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {isLoading ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="w-8 h-8 rounded-full border-2 border-orange-500 border-t-transparent animate-spin" />
          </div>
        ) : !vendor ? (
          <div className="flex-1 flex items-center justify-center text-gray-400">Failed to load vendor</div>
        ) : (
          <div className="flex-1 overflow-y-auto">
            <div className="relative h-24 bg-gradient-to-br from-orange-100 to-orange-200 shrink-0">
              {(vendor as any).banner_url && (
                <img src={(vendor as any).banner_url} alt="banner" className="absolute inset-0 w-full h-full object-cover" />
              )}
              <div className="absolute -bottom-8 left-6">
                {vendor.logo_url ? (
                  <img
                    src={vendor.logo_url}
                    alt={vendor.company_name}
                    className="w-16 h-16 rounded-2xl object-cover border-4 border-white shadow"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-2xl bg-orange-500 text-white text-2xl font-bold flex items-center justify-center border-4 border-white shadow">
                    {vendor.company_name.charAt(0)}
                  </div>
                )}
              </div>
            </div>

            <div className="px-6 pt-12 pb-6 space-y-6">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-xl font-bold text-gray-900">{vendor.company_name}</h3>
                  {vendor.verified ? (
                    <span className="flex items-center gap-1 text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full font-medium">
                      <ShieldCheck className="w-3 h-3" /> Verified
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full font-medium">
                      Non-Verified
                    </span>
                  )}
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLOR[vendor.status] ?? "bg-gray-100 text-gray-500"}`}>
                    {STATUS_LABEL[vendor.status] ?? vendor.status}
                  </span>
                </div>
                {vendor.company_description && (
                  <p className="text-sm text-gray-500 mt-1 leading-relaxed">{vendor.company_description}</p>
                )}
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Company Details</h4>
                <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                  {(vendor as any).seller_business_name && (
                    <div className="flex items-center gap-3">
                      <Briefcase className="w-4 h-4 text-gray-400 shrink-0" />
                      <span className="text-sm text-gray-700">Seller: <strong>{(vendor as any).seller_business_name}</strong></span>
                    </div>
                  )}
                  {vendor.country_code && (
                    <div className="flex items-center gap-3">
                      <MapPin className="w-4 h-4 text-gray-400 shrink-0" />
                      <span className="text-sm text-gray-700">Country: <strong>{vendor.country_code}</strong></span>
                    </div>
                  )}
                  {vendor.industry && (
                    <div className="flex items-center gap-3">
                      <Building2 className="w-4 h-4 text-gray-400 shrink-0" />
                      <span className="text-sm text-gray-700">Industry: <strong>{vendor.industry}</strong></span>
                    </div>
                  )}
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-gray-400 shrink-0">📅</span>
                    <span className="text-sm text-gray-700">
                      Joined: <strong>{vendor.created_at ? new Date(vendor.created_at).toLocaleDateString() : "—"}</strong>
                    </span>
                  </div>
                </div>
              </div>

              <DocumentsReviewPanel vendorId={vendorId} />
            </div>
          </div>
        )}

        {vendor && (
          <div className="px-6 py-4 border-t border-gray-100 flex items-center gap-2 bg-white">
            {vendor.status === "pending" && (
              <>
                <button
                  onClick={() => onApprove(vendor.id)}
                  disabled={isPendingApprove}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium text-emerald-600 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors disabled:opacity-50"
                >
                  <CheckCircle className="w-4 h-4" /> Activate
                </button>
                <button
                  onClick={() => onReject(vendor.id)}
                  disabled={isPendingReject}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 transition-colors disabled:opacity-50"
                >
                  <XCircle className="w-4 h-4" /> Suspend
                </button>
              </>
            )}
            {vendor.status === "active" && (
              <button
                onClick={() => onReject(vendor.id)}
                disabled={isPendingReject}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 transition-colors disabled:opacity-50"
              >
                <XCircle className="w-4 h-4" /> Suspend
              </button>
            )}
            {vendor.status === "suspended" && (
              <button
                onClick={() => onApprove(vendor.id)}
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

export default function AdminB2b() {
  const [statusFilter, setStatusFilter] = useState("pending");
  const [verifiedFilter, setVerifiedFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const params: Record<string, string> = {};
  if (statusFilter !== "all") params.status = statusFilter;
  if (verifiedFilter !== "all") params.verified = verifiedFilter;
  const { data, isLoading } = useAdminListB2bVendors(params, {
    query: { queryKey: getAdminListB2bVendorsQueryKey(params) },
  });

  const approve = useAdminApproveB2bVendor({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getAdminListB2bVendorsQueryKey(params) });
        if (selectedId) queryClient.invalidateQueries({ queryKey: ["admin-b2b-vendor-detail", selectedId] });
        toast({ title: "Vendor activated" });
      },
    },
  });
  const reject = useAdminRejectB2bVendor({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getAdminListB2bVendorsQueryKey(params) });
        if (selectedId) queryClient.invalidateQueries({ queryKey: ["admin-b2b-vendor-detail", selectedId] });
        toast({ title: "Vendor status updated" });
      },
    },
  });

  const vendors = (data?.vendors ?? []).filter(
    (v) => !search || v.company_name.toLowerCase().includes(search.toLowerCase())
  );
  const total = data?.total ?? 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">B2B Vendors</h1>
        <p className="text-sm text-gray-400 mt-0.5">{total} vendors · manage bulk-buy vendor status and verification</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 p-4 flex flex-col gap-3 shadow-sm">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by company name..."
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

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 bg-gray-100 animate-pulse rounded-xl" />
          ))}
        </div>
      ) : vendors.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-16 text-center shadow-sm">
          <p className="text-gray-400 font-medium">No B2B vendors found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {vendors.map((vendor) => (
            <div
              key={vendor.id}
              className="bg-white rounded-xl border border-gray-100 p-5 flex items-center gap-4 shadow-sm hover:border-gray-200 transition-colors"
            >
              {vendor.logo_url ? (
                <img
                  src={vendor.logo_url}
                  alt={vendor.company_name}
                  className="w-12 h-12 rounded-xl object-cover shrink-0 border border-gray-100"
                />
              ) : (
                <div className="w-12 h-12 rounded-xl bg-orange-100 text-orange-500 font-bold text-lg flex items-center justify-center shrink-0">
                  {vendor.company_name.charAt(0)}
                </div>
              )}

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    onClick={() => setSelectedId(vendor.id)}
                    className="font-semibold text-gray-800 hover:text-orange-600 transition-colors truncate"
                  >
                    {vendor.company_name}
                  </button>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_COLOR[vendor.status] ?? "bg-gray-100 text-gray-500"}`}>
                    {STATUS_LABEL[vendor.status] ?? vendor.status}
                  </span>
                  {vendor.verified ? (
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
                  {vendor.industry && <span>{vendor.industry}</span>}
                  {vendor.company_description && (
                    <span className="truncate max-w-xs hidden sm:block">{vendor.company_description}</span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => setSelectedId(vendor.id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-gray-600 bg-gray-50 hover:bg-gray-100 border border-gray-200 transition-colors"
                >
                  <Eye className="w-4 h-4" />
                  Profile
                </button>
                {vendor.status === "pending" && (
                  <>
                    <button
                      onClick={() => approve.mutate({ id: vendor.id })}
                      disabled={approve.isPending}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-emerald-600 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors disabled:opacity-50"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Activate
                    </button>
                    <button
                      onClick={() => reject.mutate({ id: vendor.id })}
                      disabled={reject.isPending}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 transition-colors disabled:opacity-50"
                    >
                      <XCircle className="w-4 h-4" />
                      Reject
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedId && (
        <VendorProfilePanel
          vendorId={selectedId}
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
