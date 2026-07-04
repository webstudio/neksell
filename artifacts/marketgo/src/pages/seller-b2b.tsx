import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Building2, ShieldCheck, CheckCircle2, Clock, XCircle, UploadCloud,
  Loader2, AlertTriangle, FileText, FileSpreadsheet, Download, PackageCheck,
} from "lucide-react";
import {
  useGetMyB2bVendor,
  useCreateMyB2bVendor,
  useUpdateMyB2bVendor,
  useGetMyB2bVerification,
  getGetMyB2bVendorQueryKey,
  getGetMyB2bVerificationQueryKey,
} from "@workspace/api-client-react";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
const token = () => localStorage.getItem("token") ?? "";

function StatusPill({ ok, label }: { ok: boolean; label: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
        ok ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"
      }`}
    >
      {ok ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
      {label}
    </span>
  );
}

function VendorProfileForm({ vendor }: { vendor: any }) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [form, setForm] = useState({
    company_name: vendor?.company_name ?? "",
    company_description: vendor?.company_description ?? "",
    industry: vendor?.industry ?? "",
    country_code: vendor?.country_code ?? "",
    logo_url: vendor?.logo_url ?? "",
    banner_url: vendor?.banner_url ?? "",
  });

  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const create = useCreateMyB2bVendor({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getGetMyB2bVendorQueryKey() });
        qc.invalidateQueries({ queryKey: getGetMyB2bVerificationQueryKey() });
        toast({ title: "B2B vendor profile created" });
      },
      onError: (err: any) => toast({ title: "Failed to create profile", description: err.message, variant: "destructive" }),
    },
  });
  const update = useUpdateMyB2bVendor({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getGetMyB2bVendorQueryKey() });
        toast({ title: "Vendor profile updated" });
      },
      onError: (err: any) => toast({ title: "Failed to update profile", description: err.message, variant: "destructive" }),
    },
  });

  const saving = create.isPending || update.isPending;

  const save = () => {
    if (!form.company_name.trim()) {
      toast({ title: "Company name is required", variant: "destructive" });
      return;
    }
    const data = {
      company_name: form.company_name.trim(),
      company_description: form.company_description.trim() || null,
      industry: form.industry.trim() || null,
      country_code: form.country_code.trim() || null,
      logo_url: form.logo_url.trim() || null,
      banner_url: form.banner_url.trim() || null,
    };
    if (vendor) update.mutate({ data });
    else create.mutate({ data });
  };

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-5 space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center shrink-0">
          <Building2 className="w-5 h-5 text-orange-500" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-900">Company Profile</h3>
          <p className="text-sm text-gray-500 mt-0.5">
            {vendor ? "Update your B2B company details." : "Register as a B2B vendor to sell bulk products."}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label>Company Name *</Label>
          <Input value={form.company_name} onChange={(e) => set("company_name", e.target.value)} placeholder="Acme Wholesale Co." />
        </div>
        <div className="space-y-1.5">
          <Label>Industry</Label>
          <Input value={form.industry} onChange={(e) => set("industry", e.target.value)} placeholder="Apparel, Electronics, etc." />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label>Company Description</Label>
        <Textarea rows={3} value={form.company_description} onChange={(e) => set("company_description", e.target.value)} placeholder="Tell buyers about your company..." />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label>Country Code</Label>
          <Input value={form.country_code} onChange={(e) => set("country_code", e.target.value.toUpperCase())} placeholder="US" maxLength={2} />
        </div>
        <div className="space-y-1.5">
          <Label>Logo URL</Label>
          <Input value={form.logo_url} onChange={(e) => set("logo_url", e.target.value)} placeholder="https://..." />
        </div>
      </div>

      <div className="pt-1">
        <Button onClick={save} disabled={saving} className="bg-orange-500 hover:bg-orange-600">
          {saving ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : null}
          {vendor ? "Save Changes" : "Register as B2B Vendor"}
        </Button>
      </div>
    </div>
  );
}

function VerificationPanel() {
  const { data, isLoading, refetch } = useGetMyB2bVerification();
  const qc = useQueryClient();
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function invalidate() {
    await qc.invalidateQueries({ queryKey: getGetMyB2bVerificationQueryKey() });
    refetch();
  }

  async function uploadFiles(files: FileList | null) {
    if (!files || !files.length) return;
    setUploading(true);
    try {
      const form = new FormData();
      Array.from(files).forEach((f) => form.append("files", f));
      const r = await fetch(`${BASE}/api/b2b/vendors/me/documents`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token()}` },
        body: form,
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      invalidate();
    } catch (err: any) {
      // eslint-disable-next-line no-alert
      console.error(err);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="w-5 h-5 animate-spin text-orange-500" />
      </div>
    );
  }
  if (!data) return null;

  const emailVerified = !!data.email_verified;
  const phoneVerified = !!data.phone_verified;
  const docsStatus = data.documents_status ?? "not_submitted";
  const documents = data.documents ?? [];
  const fullyVerified = !!data.verified;

  return (
    <div className="space-y-4">
      {fullyVerified && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
          <p className="text-sm text-green-800">
            You're fully verified! You can now upload bulk B2B products.
          </p>
        </div>
      )}

      <div className="bg-white border border-gray-200 rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="font-semibold text-gray-900 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-orange-500" /> B2B Verification Status
          </h4>
          <span className="text-xs font-semibold capitalize text-gray-500">{data.status}</span>
        </div>
        <div className="flex items-center gap-4 flex-wrap">
          <StatusPill ok={emailVerified} label={emailVerified ? "Email verified" : "Email pending"} />
          <StatusPill ok={phoneVerified} label={phoneVerified ? "Phone verified" : "Phone pending"} />
          {docsStatus === "approved" && <StatusPill ok label="Documents approved" />}
          {docsStatus === "pending" && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700">
              <Clock className="w-3.5 h-3.5" /> Documents under review
            </span>
          )}
          {docsStatus === "rejected" && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700">
              <XCircle className="w-3.5 h-3.5" /> Documents rejected
            </span>
          )}
          {docsStatus === "not_submitted" && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-600">
              Documents not submitted
            </span>
          )}
        </div>
        <p className="text-xs text-gray-400">
          Email and phone verification are managed on your{" "}
          <a href={`${BASE}/seller/verification`} className="text-orange-500 hover:underline">
            Seller Verification
          </a>{" "}
          page. Company documents are uploaded here, specific to your B2B vendor account.
        </p>

        {docsStatus === "rejected" && data.documents_rejection_reason && (
          <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg p-3">
            <AlertTriangle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
            <p className="text-sm text-red-700">{data.documents_rejection_reason}</p>
          </div>
        )}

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

        {docsStatus !== "approved" && docsStatus !== "pending" && (
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,.webp"
              multiple
              className="hidden"
              onChange={(e) => uploadFiles(e.target.files)}
            />
            <Button
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
            >
              {uploading ? (
                <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
              ) : (
                <UploadCloud className="w-3.5 h-3.5 mr-1.5" />
              )}
              Upload company documents
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

function BulkUploadPanel({ verified }: { verified: boolean }) {
  const { toast } = useToast();
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function downloadTemplate() {
    const r = await fetch(`${BASE}/api/b2b/products/template`, {
      headers: { Authorization: `Bearer ${token()}` },
    });
    if (!r.ok) {
      toast({ title: "Failed to download template", variant: "destructive" });
      return;
    }
    const blob = await r.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "neksell-b2b-products-template.xlsx";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleUpload(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    setUploading(true);
    setResult(null);
    try {
      const form = new FormData();
      form.append("file", file);
      const r = await fetch(`${BASE}/api/b2b/products/bulk`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token()}` },
        body: form,
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error ?? "Upload failed");
      setResult(d);
      toast({ title: `Created ${d.created} products`, description: d.failed ? `${d.failed} rows failed` : undefined });
    } catch (err: any) {
      toast({ title: "Bulk upload failed", description: err.message, variant: "destructive" });
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-5 space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center shrink-0">
          <FileSpreadsheet className="w-5 h-5 text-purple-500" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-900">Bulk Product Upload</h3>
          <p className="text-sm text-gray-500 mt-0.5">
            Upload an Excel file to create many bulk (MOQ) products at once.
          </p>
        </div>
      </div>

      {!verified && (
        <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-lg p-3">
          <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
          <p className="text-sm text-amber-800">
            Complete B2B verification above (email, phone, and company documents) before uploading bulk products.
          </p>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <Button variant="outline" size="sm" onClick={downloadTemplate}>
          <Download className="w-3.5 h-3.5 mr-1.5" /> Download Template
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx,.xls"
          className="hidden"
          onChange={(e) => handleUpload(e.target.files)}
        />
        <Button
          size="sm"
          onClick={() => fileInputRef.current?.click()}
          disabled={!verified || uploading}
          className="bg-orange-500 hover:bg-orange-600"
        >
          {uploading ? <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> : <UploadCloud className="w-3.5 h-3.5 mr-1.5" />}
          Upload Excel File
        </Button>
      </div>

      {result && (
        <div className="bg-gray-50 rounded-xl p-4 space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium text-gray-800">
            <PackageCheck className="w-4 h-4 text-emerald-500" />
            {result.created} created, {result.failed} failed
          </div>
          {result.errors?.length > 0 && (
            <ul className="text-xs text-red-600 space-y-1 max-h-40 overflow-y-auto">
              {result.errors.map((e: any, i: number) => (
                <li key={i}>Row {e.row}: {e.message}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

export default function SellerB2b() {
  const { data: vendor, isLoading } = useGetMyB2bVendor({
    query: { retry: false, queryKey: getGetMyB2bVendorQueryKey() },
  });

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 flex justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-orange-500" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <div className="mb-2">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Building2 className="w-6 h-6 text-orange-500" /> B2B Vendor
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          Set up your company profile, get verified, and list bulk products with minimum order quantities.
        </p>
      </div>

      <VendorProfileForm vendor={vendor} />

      {vendor && (
        <>
          <VerificationPanel />
          <BulkUploadPanel verified={!!vendor.verified} />
        </>
      )}
    </div>
  );
}
