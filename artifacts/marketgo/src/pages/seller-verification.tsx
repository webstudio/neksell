import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Mail, Phone, FileText, CheckCircle2, Clock, XCircle, UploadCloud,
  ShieldCheck, Loader2, RefreshCw, AlertTriangle,
} from "lucide-react";
import { useGetMySellerVerification, getGetMySellerVerificationQueryKey } from "@workspace/api-client-react";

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

export default function SellerVerification() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const { data, isLoading, refetch } = useGetMySellerVerification();

  const [resendingEmail, setResendingEmail] = useState(false);
  const [newPhone, setNewPhone] = useState("");
  const [phoneOtp, setPhoneOtp] = useState("");
  const [phoneStep, setPhoneStep] = useState<"idle" | "editing" | "otp">("idle");
  const [savingPhone, setSavingPhone] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function invalidate() {
    await qc.invalidateQueries({ queryKey: getGetMySellerVerificationQueryKey() });
    refetch();
  }

  async function resendEmail() {
    setResendingEmail(true);
    try {
      const meRes = await fetch(`${BASE}/api/auth/me`, { headers: { Authorization: `Bearer ${token()}` } });
      const me = await meRes.json();
      if (!meRes.ok) throw new Error(me.error ?? "Failed to load account");
      const r = await fetch(`${BASE}/api/auth/resend-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token()}` },
        body: JSON.stringify({ user_id: me.id, type: "email" }),
      });
      if (!r.ok) throw new Error((await r.json()).error);
      toast({ title: "Verification email sent" });
    } catch (err: any) {
      toast({ title: "Failed to resend email", description: err.message, variant: "destructive" });
    } finally {
      setResendingEmail(false);
    }
  }

  async function savePhone() {
    if (!newPhone.trim()) return;
    setSavingPhone(true);
    try {
      const r = await fetch(`${BASE}/api/auth/phone`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token()}` },
        body: JSON.stringify({ phone: newPhone.trim() }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      toast({ title: "Verification code sent to your phone" });
      setPhoneStep("otp");
    } catch (err: any) {
      toast({ title: "Failed to update phone", description: err.message, variant: "destructive" });
    } finally {
      setSavingPhone(false);
    }
  }

  async function verifyPhoneOtp() {
    if (phoneOtp.length < 4) return;
    setSavingPhone(true);
    try {
      const r = await fetch(`${BASE}/api/auth/me`, { headers: { Authorization: `Bearer ${token()}` } });
      const me = await r.json();
      const vr = await fetch(`${BASE}/api/auth/verify-phone`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: me.id, code: phoneOtp }),
      });
      const d = await vr.json();
      if (!vr.ok) throw new Error(d.error);
      toast({ title: "Phone verified!" });
      setPhoneStep("idle");
      setPhoneOtp("");
      setNewPhone("");
      invalidate();
    } catch (err: any) {
      toast({ title: "Invalid code", description: err.message, variant: "destructive" });
    } finally {
      setSavingPhone(false);
    }
  }

  async function uploadFiles(files: FileList | null) {
    if (!files || !files.length) return;
    setUploading(true);
    try {
      const form = new FormData();
      Array.from(files).forEach((f) => form.append("files", f));
      const r = await fetch(`${BASE}/api/sellers/me/documents`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token()}` },
        body: form,
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      toast({ title: "Documents submitted for review" });
      invalidate();
    } catch (err: any) {
      toast({ title: "Upload failed", description: err.message, variant: "destructive" });
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 flex justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-orange-500" />
      </div>
    );
  }

  const emailVerified = !!data?.email_verified;
  const phoneVerified = !!data?.phone_verified;
  const docsStatus = data?.documents_status ?? "not_submitted";
  const documents = data?.documents ?? [];
  const fullyVerified = !!data?.verified;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-orange-500" /> Seller Verification
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          Complete all three steps below to unlock product listing. Your account status:{" "}
          <span className="font-semibold capitalize">{data?.status}</span>
        </p>
      </div>

      {fullyVerified && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6 flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
          <p className="text-sm text-green-800">
            You're fully verified! You can list products once your account is active.
          </p>
        </div>
      )}

      <div className="space-y-4">
        {/* Email */}
        <div className="bg-white border border-gray-200 rounded-2xl p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5 text-orange-500" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Email Verification</h3>
                <p className="text-sm text-gray-500 mt-0.5">Confirm your email address via the link we sent you.</p>
              </div>
            </div>
            <StatusPill ok={emailVerified} label={emailVerified ? "Verified" : "Pending"} />
          </div>
          {!emailVerified && (
            <div className="mt-4 pl-13">
              <Button variant="outline" size="sm" onClick={resendEmail} disabled={resendingEmail}>
                <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${resendingEmail ? "animate-spin" : ""}`} />
                Resend verification email
              </Button>
            </div>
          )}
        </div>

        {/* Phone */}
        <div className="bg-white border border-gray-200 rounded-2xl p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                <Phone className="w-5 h-5 text-blue-500" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Phone Verification</h3>
                <p className="text-sm text-gray-500 mt-0.5">
                  {data?.phone ? `Current: ${data.phone}` : "Add a phone number to receive an SMS code."}
                </p>
              </div>
            </div>
            <StatusPill ok={phoneVerified} label={phoneVerified ? "Verified" : "Pending"} />
          </div>

          {!phoneVerified && (
            <div className="mt-4 pl-13 space-y-3">
              {phoneStep !== "otp" ? (
                <div className="flex gap-2 max-w-sm">
                  <Input
                    placeholder="+61 415 080 102"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                  />
                  <Button size="sm" onClick={savePhone} disabled={savingPhone || !newPhone.trim()}>
                    {savingPhone ? <Loader2 className="w-4 h-4 animate-spin" /> : "Send Code"}
                  </Button>
                </div>
              ) : (
                <div className="flex gap-2 max-w-sm">
                  <Input
                    placeholder="Enter 6-digit code"
                    maxLength={6}
                    value={phoneOtp}
                    onChange={(e) => setPhoneOtp(e.target.value.replace(/\D/g, ""))}
                  />
                  <Button size="sm" onClick={verifyPhoneOtp} disabled={savingPhone || phoneOtp.length < 4}>
                    {savingPhone ? <Loader2 className="w-4 h-4 animate-spin" /> : "Verify"}
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Documents */}
        <div className="bg-white border border-gray-200 rounded-2xl p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5 text-purple-500" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Company Documents</h3>
                <p className="text-sm text-gray-500 mt-0.5">
                  Upload a business license, tax ID, or incorporation document (PDF, JPG, PNG, WEBP).
                </p>
              </div>
            </div>
            {docsStatus === "approved" && <StatusPill ok label="Approved" />}
            {docsStatus === "pending" && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700">
                <Clock className="w-3.5 h-3.5" /> Under Review
              </span>
            )}
            {docsStatus === "rejected" && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700">
                <XCircle className="w-3.5 h-3.5" /> Rejected
              </span>
            )}
            {docsStatus === "not_submitted" && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-600">
                Not Submitted
              </span>
            )}
          </div>

          {docsStatus === "rejected" && data?.documents_rejection_reason && (
            <div className="mt-3 pl-13 flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg p-3">
              <AlertTriangle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">{data.documents_rejection_reason}</p>
            </div>
          )}

          {documents.length > 0 && (
            <div className="mt-3 pl-13 space-y-1.5">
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
            <div className="mt-4 pl-13">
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
                Upload documents
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
