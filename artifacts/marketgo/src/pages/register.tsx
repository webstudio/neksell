import { useState, useRef } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  CheckCircle, Mail, Phone, ShieldCheck, Loader2, Eye, EyeOff, RefreshCw,
} from "lucide-react";

type Branding = { site_name: string; logo_type: string; logo_text: string | null; logo_image_url: string | null };
function useBranding() {
  return useQuery<Branding>({
    queryKey: ["settings/branding"],
    queryFn: () => fetch("/api/settings/branding").then((r) => r.json()),
    staleTime: 60_000,
  });
}

type Step = "form" | "verify-email" | "verify-phone" | "done";

type RegisterResult = {
  user: { id: number; email: string; name: string; role: string; phone?: string | null };
  email_otp: string;
  phone_otp?: string;
  message: string;
};

export default function Register() {
  const [step, setStep] = useState<Step>("form");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const { toast } = useToast();
  const { t } = useI18n();
  const { data: branding, isLoading: brandingLoading } = useBranding();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("buyer");
  const [businessName, setBusinessName] = useState("");

  const [result, setResult] = useState<RegisterResult | null>(null);
  const [emailOtp, setEmailOtp] = useState(["", "", "", "", "", ""]);
  const [phoneOtp, setPhoneOtp] = useState(["", "", "", "", "", ""]);
  const [emailVerified, setEmailVerified] = useState(false);

  const emailRefs = useRef<(HTMLInputElement | null)[]>([]);
  const phoneRefs = useRef<(HTMLInputElement | null)[]>([]);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const r = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name, email, phone: phone || undefined, password, role,
          business_name: role === "seller" ? businessName : undefined,
        }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error ?? "Registration failed");
      setResult(data);
      setStep("verify-email");
    } catch (err: any) {
      toast({ title: "Registration failed", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }

  function handleOtpChange(
    vals: string[], setVals: (v: string[]) => void,
    refs: React.MutableRefObject<(HTMLInputElement | null)[]>,
    idx: number, value: string
  ) {
    const digit = value.replace(/\D/g, "").slice(-1);
    const next = [...vals];
    next[idx] = digit;
    setVals(next);
    if (digit && idx < 5) refs.current[idx + 1]?.focus();
  }

  function handleOtpKey(
    vals: string[], setVals: (v: string[]) => void,
    refs: React.MutableRefObject<(HTMLInputElement | null)[]>,
    idx: number, key: string
  ) {
    if (key === "Backspace" && !vals[idx] && idx > 0) {
      refs.current[idx - 1]?.focus();
    }
  }

  function handleOtpPaste(
    setVals: (v: string[]) => void,
    refs: React.MutableRefObject<(HTMLInputElement | null)[]>,
    e: React.ClipboardEvent
  ) {
    const digits = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6).split("");
    if (digits.length) {
      setVals([...digits, ...Array(6 - digits.length).fill("")]);
      refs.current[Math.min(digits.length, 5)]?.focus();
      e.preventDefault();
    }
  }

  async function handleVerifyEmail() {
    const code = emailOtp.join("");
    if (code.length < 6) { toast({ title: "Enter all 6 digits", variant: "destructive" }); return; }
    setLoading(true);
    try {
      const r = await fetch("/api/auth/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: result!.user.id, code }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error);
      setEmailVerified(true);
      toast({ title: "Email verified!" });
      if (result?.phone_otp && phone) {
        setTimeout(() => setStep("verify-phone"), 800);
      } else {
        setTimeout(() => setStep("done"), 800);
      }
    } catch (err: any) {
      toast({ title: "Invalid code", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyPhone() {
    const code = phoneOtp.join("");
    if (code.length < 6) { toast({ title: "Enter all 6 digits", variant: "destructive" }); return; }
    setLoading(true);
    try {
      const r = await fetch("/api/auth/verify-phone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: result!.user.id, code }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error);
      toast({ title: "Phone verified!" });
      setStep("done");
    } catch (err: any) {
      toast({ title: "Invalid code", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }

  async function resend(type: "email" | "phone") {
    setResending(true);
    try {
      const r = await fetch("/api/auth/resend-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: result!.user.id, type }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error);
      if (type === "email") setResult((prev) => prev ? { ...prev, email_otp: data.otp_code } : prev);
      else setResult((prev) => prev ? { ...prev, phone_otp: data.otp_code } : prev);
      toast({ title: "New code sent" });
    } catch (err: any) {
      toast({ title: "Failed to resend", description: err.message, variant: "destructive" });
    } finally {
      setResending(false);
    }
  }

  function OtpBoxes({
    vals, setVals, refs,
  }: { vals: string[]; setVals: (v: string[]) => void; refs: React.MutableRefObject<(HTMLInputElement | null)[]> }) {
    return (
      <div className="flex gap-2 justify-center">
        {vals.map((v, i) => (
          <input
            key={i}
            ref={(el) => { refs.current[i] = el; }}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={v}
            onChange={(e) => handleOtpChange(vals, setVals, refs, i, e.target.value)}
            onKeyDown={(e) => handleOtpKey(vals, setVals, refs, i, e.key)}
            onPaste={(e) => handleOtpPaste(setVals, refs, e)}
            className="w-11 h-12 text-center text-xl font-bold rounded-lg border-2 border-gray-200 focus:border-orange-500 focus:outline-none transition-colors"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-16 flex justify-center">
      <div className="w-full max-w-md">

        {/* Step indicator */}
        {step !== "form" && (
          <div className="flex items-center justify-center gap-2 mb-8">
            {[
              { key: "form", label: "Account" },
              { key: "verify-email", label: t("email") },
              ...(phone ? [{ key: "verify-phone", label: "Phone" }] : []),
              { key: "done", label: t("all_done") },
            ].map(({ key, label }, i, arr) => {
              const stepIdx = arr.findIndex((s) => s.key === step);
              const done = i < stepIdx || step === "done";
              const current = key === step;
              return (
                <div key={key} className="flex items-center gap-2">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                    done ? "bg-green-500 text-white" : current ? "bg-orange-500 text-white" : "bg-gray-200 text-gray-500"
                  }`}>
                    {done ? <CheckCircle className="w-4 h-4" /> : i + 1}
                  </div>
                  <span className={`text-xs font-medium ${current ? "text-orange-500" : done ? "text-green-600" : "text-gray-400"}`}>
                    {label}
                  </span>
                  {i < arr.length - 1 && <div className="w-8 h-px bg-gray-200" />}
                </div>
              );
            })}
          </div>
        )}

        <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100">

          {/* STEP: FORM */}
          {step === "form" && (
            <>
              <div className="mb-7 text-center">
                {brandingLoading ? (
                  <span className="h-12 mb-5 block" aria-hidden="true" />
                ) : branding?.logo_type === "image" && branding.logo_image_url ? (
                  <img src={branding.logo_image_url} alt={branding.site_name ?? "Logo"} className="h-12 w-auto mx-auto mb-5 object-contain" />
                ) : (
                  <img src="/neksell-logo.jpg" alt="NekSell" className="h-12 w-auto mx-auto mb-5 object-contain" />
                )}
                <h1 className="text-2xl font-bold mb-1.5">{t("create_account")}</h1>
                <p className="text-gray-500 text-sm">{t("join_marketplace")}</p>
              </div>

              <form onSubmit={handleRegister} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="name">{t("full_name")}</Label>
                  <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="John Doe" required />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="email">{t("email")}</Label>
                  <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" required />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="phone">{t("phone_optional")}</Label>
                  <Input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+61 415 080 102" />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="password">{t("password")}</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPw ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      minLength={6}
                      className="pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw((p) => !p)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label>{t("i_am_a")}</Label>
                  <Select value={role} onValueChange={setRole}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="buyer">🛍️ {t("buyer_role")}</SelectItem>
                      <SelectItem value="seller">🏪 {t("seller_role")}</SelectItem>
                      <SelectItem value="affiliate">📣 {t("affiliate_role")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {role === "seller" && (
                  <div className="space-y-1.5">
                    <Label htmlFor="business_name">Business name</Label>
                    <Input
                      id="business_name"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="Acme Supplies Co."
                      required
                    />
                  </div>
                )}

                <Button type="submit" className="w-full bg-orange-500 hover:bg-orange-600 h-11 text-base" disabled={loading}>
                  {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> {t("creating")}</> : t("create_account")}
                </Button>

                <p className="text-center text-sm text-gray-500">
                  {t("already_account")}{" "}
                  <Link href="/login" className="text-orange-500 hover:underline font-medium">{t("sign_in")}</Link>
                </p>
              </form>
            </>
          )}

          {/* STEP: VERIFY EMAIL */}
          {step === "verify-email" && (
            <div className="text-center space-y-6">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto">
                <Mail className="w-8 h-8 text-orange-500" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">{t("verify_email")}</h2>
                <p className="text-sm text-gray-500 mt-1.5">
                  {t("enter_code_desc")}: <span className="font-medium text-gray-800">{result?.user.email}</span>
                </p>
              </div>

              {result?.email_otp && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-left">
                  <p className="text-xs font-semibold text-amber-700 mb-1">📧 Demo — email not sent in dev mode</p>
                  <p className="text-xs text-amber-600">Your code: <span className="font-mono font-bold text-lg text-amber-800">{result.email_otp}</span></p>
                </div>
              )}

              <OtpBoxes vals={emailOtp} setVals={setEmailOtp} refs={emailRefs} />

              {emailVerified ? (
                <div className="flex items-center justify-center gap-2 text-green-600 font-medium">
                  <CheckCircle className="w-5 h-5" /> Email verified!
                </div>
              ) : (
                <Button onClick={handleVerifyEmail} disabled={loading} className="w-full bg-orange-500 hover:bg-orange-600 h-11">
                  {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> {t("verifying")}</> : t("verify")}
                </Button>
              )}

              <div className="flex items-center justify-center gap-4 text-sm">
                <button
                  onClick={() => resend("email")}
                  disabled={resending}
                  className="text-gray-500 hover:text-orange-500 flex items-center gap-1.5 transition-colors"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${resending ? "animate-spin" : ""}`} />
                  {t("resend_code")}
                </button>
              </div>
            </div>
          )}

          {/* STEP: VERIFY PHONE */}
          {step === "verify-phone" && (
            <div className="text-center space-y-6">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
                <Phone className="w-8 h-8 text-blue-500" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Verify your phone</h2>
                <p className="text-sm text-gray-500 mt-1.5">
                  We sent a 6-digit code to <span className="font-medium text-gray-800">{phone}</span>
                </p>
              </div>

              {result?.phone_otp && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-left">
                  <p className="text-xs font-semibold text-amber-700 mb-1">📱 Demo — SMS not sent in dev mode</p>
                  <p className="text-xs text-amber-600">Your code: <span className="font-mono font-bold text-lg text-amber-800">{result.phone_otp}</span></p>
                </div>
              )}

              <OtpBoxes vals={phoneOtp} setVals={setPhoneOtp} refs={phoneRefs} />

              <Button onClick={handleVerifyPhone} disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 h-11">
                {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> {t("verifying")}</> : t("verify")}
              </Button>

              <div className="flex items-center justify-center gap-4 text-sm">
                <button onClick={() => resend("phone")} disabled={resending} className="text-gray-500 hover:text-orange-500 flex items-center gap-1.5">
                  <RefreshCw className={`w-3.5 h-3.5 ${resending ? "animate-spin" : ""}`} /> {t("resend_code")}
                </button>
                <span className="text-gray-300">·</span>
                <button onClick={() => setStep("done")} className="text-gray-500 hover:text-orange-500">Skip</button>
              </div>
            </div>
          )}

          {/* STEP: DONE */}
          {step === "done" && (
            <div className="text-center space-y-6 py-4">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                <ShieldCheck className="w-10 h-10 text-green-500" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{t("all_done")}</h2>
                <p className="text-gray-500 mt-2 leading-relaxed">
                  Your account has been verified and is now{" "}
                  <span className="font-semibold text-amber-600">pending admin approval</span>.
                </p>
                <p className="text-sm text-gray-400 mt-2">
                  You'll be able to sign in once our team approves your account. This usually takes less than 24 hours.
                </p>
              </div>
              <div className="bg-gray-50 rounded-xl p-4 text-left space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
                  <span className="text-gray-700">Account created as <strong>{result?.user.name}</strong></span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
                  <span className="text-gray-700">Email <strong>{result?.user.email}</strong> verified</span>
                </div>
                {emailVerified && phone && (
                  <div className="flex items-center gap-2 text-sm">
                    <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
                    <span className="text-gray-700">Phone number verified</span>
                  </div>
                )}
              </div>
              <Link href="/login">
                <Button className="w-full bg-orange-500 hover:bg-orange-600 h-11">
                  {t("go_to_login")}
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
