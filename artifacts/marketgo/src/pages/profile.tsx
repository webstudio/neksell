import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "@/lib/auth";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Camera, Upload, Loader2, User, LifeBuoy, ChevronRight, ShoppingBag, ShieldCheck, MessageSquare, MessageCircle } from "lucide-react";
import { Link } from "wouter";
import { useI18n } from "@/lib/i18n";

const BASE = (import.meta as any).env.BASE_URL?.replace(/\/$/, "") ?? "";
const TOKEN = () => localStorage.getItem("token");

async function uploadImage(file: File): Promise<string> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch(`${BASE}/api/upload/profile-image`, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN()}` },
    body: form,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error ?? "Upload failed");
  }
  const data = await res.json();
  return data.url as string;
}

async function saveProfile(body: Record<string, string | null>): Promise<void> {
  const res = await fetch(`${BASE}/api/auth/profile`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${TOKEN()}` },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error ?? "Save failed");
  }
  return res.json();
}

async function authPost(path: string, body: Record<string, unknown>) {
  const res = await fetch(`${BASE}/api${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${TOKEN()}` },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "Request failed");
  return data;
}

const schema = z.object({
  name: z.string().min(1, "Name required"),
  phone: z.string().optional(),
});
type FormValues = z.infer<typeof schema>;

export default function Profile() {
  const { user, refreshUser } = useAuth() as any;
  const { toast } = useToast();
  const qc = useQueryClient();
  const { t } = useI18n();

  const [avatarUrl, setAvatarUrl] = useState<string>("");
  const [coverUrl, setCoverUrl] = useState<string>("");
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [coverUploading, setCoverUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [sendingChannel, setSendingChannel] = useState<"sms" | "whatsapp" | null>(null);
  const [verifying, setVerifying] = useState(false);

  const avatarRef = useRef<HTMLInputElement>(null);
  const coverRef = useRef<HTMLInputElement>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", phone: "" },
  });

  useEffect(() => {
    if (user) {
      form.reset({ name: user.name ?? "", phone: user.phone ?? "" });
      setAvatarUrl(user.avatar ?? "");
      setCoverUrl(user.coverImage ?? user.cover_image ?? "");
    }
  }, [user]);

  if (!user) {
    return <div className="flex items-center justify-center h-64 text-muted-foreground">{t("profile_login_required")}</div>;
  }

  const handleAvatarFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarUploading(true);
    try {
      const url = await uploadImage(file);
      setAvatarUrl(url);
      toast({ title: "Avatar uploaded — click Save Changes to apply." });
    } catch (err) {
      toast({ title: "Upload failed", description: (err as Error).message, variant: "destructive" });
    } finally {
      setAvatarUploading(false);
      e.target.value = "";
    }
  };

  const handleCoverFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCoverUploading(true);
    try {
      const url = await uploadImage(file);
      setCoverUrl(url);
      toast({ title: "Cover uploaded — click Save Changes to apply." });
    } catch (err) {
      toast({ title: "Upload failed", description: (err as Error).message, variant: "destructive" });
    } finally {
      setCoverUploading(false);
      e.target.value = "";
    }
  };

  const phoneVerified = Boolean(user.phoneVerified ?? user.phone_verified);

  const refreshMe = async () => {
    if (typeof refreshUser === "function") {
      await refreshUser();
    } else {
      const me = await fetch(`${BASE}/api/auth/me`, { headers: { Authorization: `Bearer ${TOKEN()}` } }).then(r => r.json());
      qc.setQueryData(["auth/me"], me);
    }
  };

  const sendCode = async (channel: "sms" | "whatsapp") => {
    setSendingChannel(channel);
    try {
      await authPost("/auth/resend-otp", { user_id: user.id, type: "phone", channel });
      setOtpSent(true);
      toast({ title: `Verification code sent via ${channel === "whatsapp" ? "WhatsApp" : "SMS"}` });
    } catch (err) {
      toast({ title: "Failed to send code", description: (err as Error).message, variant: "destructive" });
    } finally {
      setSendingChannel(null);
    }
  };

  const verifyCode = async () => {
    if (!otpCode.trim()) return;
    setVerifying(true);
    try {
      await authPost("/auth/verify-phone", { user_id: user.id, code: otpCode.trim() });
      await refreshMe();
      setOtpSent(false);
      setOtpCode("");
      toast({ title: "Phone number verified!" });
    } catch (err) {
      toast({ title: "Verification failed", description: (err as Error).message, variant: "destructive" });
    } finally {
      setVerifying(false);
    }
  };

  const onSubmit = async (values: FormValues) => {
    setSaving(true);
    try {
      await saveProfile({
        name: values.name,
        phone: values.phone ?? null,
        avatar: avatarUrl || null,
        cover_image: coverUrl || null,
      });
      // Refresh the user session so the new data shows everywhere
      if (typeof refreshUser === "function") {
        await refreshUser();
      } else {
        // fallback: re-fetch /auth/me and update queryClient cache
        const me = await fetch(`${BASE}/api/auth/me`, { headers: { Authorization: `Bearer ${TOKEN()}` } }).then(r => r.json());
        qc.setQueryData(["auth/me"], me);
      }
      toast({ title: "Profile saved!" });
    } catch (err) {
      toast({ title: "Save failed", description: (err as Error).message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      <h1 className="text-2xl font-bold">{t("profile_settings")}</h1>

      {/* Cover + Avatar card */}
      <Card className="overflow-hidden">
        {/* Cover image area */}
        <div
          className="relative w-full bg-gradient-to-br from-orange-400 to-orange-600 cursor-pointer group"
          style={{ height: "160px" }}
          onClick={() => !coverUploading && coverRef.current?.click()}
          title="Click to change cover photo"
        >
          {coverUrl ? (
            <img src={coverUrl} alt="Cover" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <p className="text-white/60 text-sm font-medium">{t("profile_cover_hint")}</p>
            </div>
          )}
          {/* Overlay */}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all flex items-center justify-center">
            <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-black/60 text-white px-4 py-2 rounded-xl flex items-center gap-2 text-sm font-medium">
              {coverUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
              {coverUploading ? t("profile_uploading") : t("profile_change_cover")}
            </div>
          </div>
          <input ref={coverRef} type="file" className="hidden" accept="image/jpeg,image/png,image/webp" onChange={handleCoverFile} />
        </div>

        <CardContent className="pt-0">
          {/* Avatar row */}
          <div className="flex items-end gap-4 -mt-8 mb-4 px-2">
            <div className="relative group">
              <Avatar className="h-20 w-20 border-4 border-white shadow-md">
                <AvatarImage src={avatarUrl || undefined} />
                <AvatarFallback className="text-2xl font-bold bg-orange-100 text-orange-600">
                  {user.name.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <button
                type="button"
                disabled={avatarUploading}
                onClick={() => avatarRef.current?.click()}
                className="absolute inset-0 rounded-full bg-black/0 group-hover:bg-black/40 transition-all flex items-center justify-center"
              >
                <span className="opacity-0 group-hover:opacity-100 transition-opacity">
                  {avatarUploading
                    ? <Loader2 className="w-5 h-5 text-white animate-spin" />
                    : <Camera className="w-5 h-5 text-white" />
                  }
                </span>
              </button>
              <input ref={avatarRef} type="file" className="hidden" accept="image/jpeg,image/png,image/webp" onChange={handleAvatarFile} />
            </div>
            <div className="mb-2">
              <p className="font-semibold text-lg" data-testid="text-username">{user.name}</p>
              <p className="text-muted-foreground text-sm" data-testid="text-email">{user.email}</p>
              <Badge variant="outline" className="mt-1 capitalize text-xs" data-testid="text-role">{user.role}</Badge>
            </div>
          </div>

          <p className="text-xs text-muted-foreground mb-4 flex items-center gap-1.5">
            <Upload className="w-3.5 h-3.5" />
            {t("profile_upload_hint")}
          </p>
        </CardContent>
      </Card>

      {/* Quick links */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Link href="/orders">
          <div className="flex items-center gap-3 p-4 bg-white rounded-xl border border-gray-100 shadow-sm hover:border-orange-200 hover:shadow-md transition-all cursor-pointer group">
            <div className="p-2 rounded-lg bg-orange-50 shrink-0">
              <ShoppingBag className="w-4 h-4 text-orange-500" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-gray-800 text-sm">{t("my_orders")}</p>
              <p className="text-xs text-gray-400">{t("profile_orders_desc")}</p>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-orange-400 transition-colors" />
          </div>
        </Link>
        <Link href="/support">
          <div className="flex items-center gap-3 p-4 bg-white rounded-xl border border-gray-100 shadow-sm hover:border-orange-200 hover:shadow-md transition-all cursor-pointer group">
            <div className="p-2 rounded-lg bg-blue-50 shrink-0">
              <LifeBuoy className="w-4 h-4 text-blue-500" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-gray-800 text-sm">{t("support_center")}</p>
              <p className="text-xs text-gray-400">{t("profile_support_desc")}</p>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-orange-400 transition-colors" />
          </div>
        </Link>
      </div>

      {/* Edit form */}
      <Card>
        <CardHeader><CardTitle className="text-base">{t("profile_edit_details")}</CardTitle></CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("full_name")}</FormLabel>
                  <FormControl><Input {...field} data-testid="input-name" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="phone" render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("profile_phone")}</FormLabel>
                  <FormControl><Input {...field} data-testid="input-phone" placeholder="+61 415 080 102" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              {/* Avatar URL fallback (manual entry) */}
              <div className="space-y-1.5">
                <label className="text-sm font-medium">{t("profile_avatar_url")}</label>
                <Input
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  data-testid="input-avatar"
                  placeholder="https://example.com/photo.jpg"
                />
              </div>

              <Button type="submit" disabled={saving} data-testid="button-save-profile" className="w-full sm:w-auto">
                {saving ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> {t("saving")}</> : t("profile_save_changes")}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {/* Phone verification */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <ShieldCheck className={`w-4 h-4 ${phoneVerified ? "text-green-500" : "text-gray-400"}`} />
            {t("profile_phone_verify")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!user.phone ? (
            <p className="text-sm text-muted-foreground">{t("profile_phone_add_hint")}</p>
          ) : phoneVerified ? (
            <div className="flex items-center gap-2">
              <Badge className="bg-green-100 text-green-700 hover:bg-green-100 gap-1" data-testid="badge-phone-verified">
                <ShieldCheck className="w-3.5 h-3.5" /> {t("profile_verified")}
              </Badge>
              <span className="text-sm text-muted-foreground">{user.phone}</span>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-amber-600 border-amber-200 bg-amber-50" data-testid="badge-phone-unverified">
                  {t("profile_not_verified")}
                </Badge>
                <span className="text-sm text-muted-foreground">{user.phone}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={sendingChannel !== null}
                  onClick={() => sendCode("sms")}
                  className="gap-1.5"
                  data-testid="button-send-sms"
                >
                  {sendingChannel === "sms" ? <Loader2 className="w-4 h-4 animate-spin" /> : <MessageSquare className="w-4 h-4" />}
                  {t("profile_send_sms")}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={sendingChannel !== null}
                  onClick={() => sendCode("whatsapp")}
                  className="gap-1.5 text-green-700 border-green-200 hover:bg-green-50"
                  data-testid="button-send-whatsapp"
                >
                  {sendingChannel === "whatsapp" ? <Loader2 className="w-4 h-4 animate-spin" /> : <MessageCircle className="w-4 h-4" />}
                  {t("profile_send_whatsapp")}
                </Button>
              </div>
              {otpSent && (
                <div className="flex items-center gap-2">
                  <Input
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder={t("profile_enter_code")}
                    maxLength={6}
                    inputMode="numeric"
                    className="max-w-[200px] font-mono tracking-widest"
                    data-testid="input-otp-code"
                  />
                  <Button
                    type="button"
                    size="sm"
                    disabled={verifying || otpCode.trim().length < 4}
                    onClick={verifyCode}
                    data-testid="button-verify-phone"
                  >
                    {verifying ? <Loader2 className="w-4 h-4 animate-spin" /> : t("verify")}
                  </Button>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
