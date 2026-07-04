import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../lib/auth";
import { useToast } from "@/hooks/use-toast";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff, Loader2, Clock, Mail, RefreshCw } from "lucide-react";

type Branding = { site_name: string; logo_type: string; logo_text: string | null; logo_image_url: string | null };
function useBranding() {
  return useQuery<Branding>({
    queryKey: ["settings/branding"],
    queryFn: () => fetch("/api/settings/branding").then((r) => r.json()),
    staleTime: 60_000,
  });
}

type LoginState = "idle" | "loading" | "email-unverified" | "pending-approval";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loginState, setLoginState] = useState<LoginState>("idle");
  const [pendingUserId, setPendingUserId] = useState<number | null>(null);
  const [resendOtp, setResendOtp] = useState<string | null>(null);
  const { data: branding, isLoading: brandingLoading } = useBranding();
  const { t } = useI18n();

  const { login } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoginState("loading");
    try {
      const r = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await r.json();

      if (r.ok) {
        login(data.token, data.user);
        const dest = data.user.role === "admin" ? "/admin/dashboard"
          : data.user.role === "seller" ? "/seller/dashboard"
          : data.user.role === "affiliate" ? "/affiliate/dashboard"
          : "/";
        setLocation(dest);
        toast({ title: `Welcome back, ${data.user.name}!` });
        return;
      }

      if (data.code === "EMAIL_UNVERIFIED") {
        setPendingUserId(data.user_id);
        setLoginState("email-unverified");
        return;
      }
      if (data.code === "PENDING_APPROVAL") {
        setLoginState("pending-approval");
        return;
      }

      throw new Error(data.error ?? "Login failed");
    } catch (err: any) {
      toast({ title: t("sign_in_failed"), description: err.message, variant: "destructive" });
      setLoginState("idle");
    }
  }

  async function resendEmailOtp() {
    if (!pendingUserId) return;
    const r = await fetch("/api/auth/resend-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: pendingUserId, type: "email" }),
    });
    const data = await r.json();
    setResendOtp(data.otp_code);
    toast({ title: "Verification code resent" });
  }

  return (
    <div className="container mx-auto px-4 py-24 flex justify-center">
      <div className="w-full max-w-md">
        <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100">

          {/* ── Email unverified state ── */}
          {loginState === "email-unverified" && (
            <div className="text-center space-y-5">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto">
                <Mail className="w-8 h-8 text-orange-500" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">{t("verify_email_first")}</h2>
                <p className="text-sm text-gray-500 mt-1.5">{t("verify_email_desc")}</p>
              </div>
              {resendOtp && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-left">
                  <p className="text-xs font-semibold text-amber-700 mb-1">📧 Demo — email not sent in dev mode</p>
                  <p className="text-xs text-amber-600">
                    Your new code: <span className="font-mono font-bold text-lg text-amber-800">{resendOtp}</span>
                  </p>
                </div>
              )}
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1 gap-2"
                  onClick={resendEmailOtp}
                >
                  <RefreshCw className="w-4 h-4" /> {t("resend_code")}
                </Button>
                <Link href="/register" className="flex-1">
                  <Button className="w-full bg-orange-500 hover:bg-orange-600 gap-2">
                    <Mail className="w-4 h-4" /> {t("go_to_verification")}
                  </Button>
                </Link>
              </div>
              <button
                onClick={() => setLoginState("idle")}
                className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
              >
                {t("back_sign_in")}
              </button>
            </div>
          )}

          {/* ── Pending approval state ── */}
          {loginState === "pending-approval" && (
            <div className="text-center space-y-5">
              <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto">
                <Clock className="w-8 h-8 text-amber-500" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">{t("account_pending")}</h2>
                <p className="text-sm text-gray-500 mt-1.5 leading-relaxed">{t("account_pending_desc")}</p>
              </div>
              <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 text-left space-y-2">
                <p className="text-xs font-semibold text-amber-700">{t("what_happens_next")}</p>
                <ul className="space-y-1 text-xs text-amber-600 list-disc list-inside">
                  <li>Our team reviews your account details</li>
                  <li>You'll receive a notification once approved</li>
                  <li>After approval, you can sign in and start using the platform</li>
                </ul>
              </div>
              <button
                onClick={() => setLoginState("idle")}
                className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
              >
                {t("back_sign_in")}
              </button>
            </div>
          )}

          {/* ── Normal login form ── */}
          {(loginState === "idle" || loginState === "loading") && (
            <>
              <div className="mb-7 text-center">
                {brandingLoading ? (
                  <span className="h-12 mb-5 block" aria-hidden="true" />
                ) : branding?.logo_type === "image" && branding.logo_image_url ? (
                  <img
                    src={branding.logo_image_url}
                    alt={branding.site_name ?? "Logo"}
                    className="h-12 w-auto mx-auto mb-5 object-contain"
                  />
                ) : (
                  <img
                    src="/neksell-logo.jpg"
                    alt="NekSell"
                    className="h-12 w-auto mx-auto mb-5 object-contain"
                  />
                )}
                <h1 className="text-2xl font-bold mb-1.5">{t("welcome_to")}</h1>
                <p className="text-gray-500 text-sm">{t("sign_in_desc")}</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-1.5">
                  <Label htmlFor="email">{t("email")}</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    required
                  />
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

                <Button
                  type="submit"
                  className="w-full bg-orange-500 hover:bg-orange-600 h-11 text-base"
                  disabled={loginState === "loading"}
                >
                  {loginState === "loading"
                    ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> {t("signing_in")}</>
                    : t("sign_in")}
                </Button>

                <p className="text-center text-sm text-gray-500">
                  {t("no_account")}{" "}
                  <Link href="/register" className="text-orange-500 hover:underline font-medium">{t("create_one")}</Link>
                </p>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
