import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Mail, Phone, MapPin, Clock, Send, CheckCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

async function fetchCmsPage(slug: string) {
  const r = await fetch(`/api/pages/${slug}`);
  if (!r.ok) return null;
  return r.json();
}

type FormState = { name: string; email: string; subject: string; message: string };

export default function Contact() {
  const { t } = useI18n();

  const { data: cmsPage } = useQuery({
    queryKey: ["cms-page", "contact-us"],
    queryFn: () => fetchCmsPage("contact-us"),
    retry: false,
    staleTime: 1000 * 60 * 5,
  });

  const CONTACT_ITEMS = [
    {
      icon: Mail,
      label: t("contact_email_label"),
      value: "support@neksell.com",
      sub: t("contact_email_sub"),
      href: "mailto:support@neksell.com",
      color: "text-orange-500",
      bg: "bg-orange-50",
    },
    {
      icon: Phone,
      label: t("contact_phone_label"),
      value: "+61 415 080 102",
      sub: t("contact_phone_sub"),
      href: "tel:+61415080102",
      color: "text-blue-500",
      bg: "bg-blue-50",
    },
    {
      icon: MapPin,
      label: t("contact_office_label"),
      value: "Australia",
      sub: t("contact_office_sub"),
      href: "https://maps.google.com",
      color: "text-pink-500",
      bg: "bg-pink-50",
    },
    {
      icon: Clock,
      label: t("contact_hours_label"),
      value: t("contact_hours_value"),
      sub: t("contact_hours_sub"),
      href: null,
      color: "text-emerald-500",
      bg: "bg-emerald-50",
    },
  ];

  const SUBJECTS = [
    { key: "contact_subj_general",     label: t("contact_subj_general") },
    { key: "contact_subj_order",       label: t("contact_subj_order") },
    { key: "contact_subj_seller",      label: t("contact_subj_seller") },
    { key: "contact_subj_affiliate",   label: t("contact_subj_affiliate") },
    { key: "contact_subj_technical",   label: t("contact_subj_technical") },
    { key: "contact_subj_partnership", label: t("contact_subj_partnership") },
    { key: "contact_subj_press",       label: t("contact_subj_press") },
    { key: "contact_subj_other",       label: t("contact_subj_other") },
  ];

  const [form, setForm] = useState<FormState>({ name: "", email: "", subject: "", message: "" });
  const [sending, setSending] = useState(false);
  const [sent, setSent]       = useState(false);
  const [errors, setErrors]   = useState<Partial<FormState>>({});

  function validate(): boolean {
    const e: Partial<FormState> = {};
    if (!form.name.trim())    e.name    = t("contact_err_name");
    if (!form.email.trim())   e.email   = t("contact_err_email");
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = t("contact_err_email_invalid");
    if (!form.subject)        e.subject = t("contact_err_subject");
    if (!form.message.trim()) e.message = t("contact_err_message");
    else if (form.message.trim().length < 20) e.message = t("contact_err_message_short");
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setSending(true);
    await new Promise((r) => setTimeout(r, 1200));
    setSending(false);
    setSent(true);
  }

  function set(key: keyof FormState, val: string) {
    setForm((f) => ({ ...f, [key]: val }));
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }));
  }

  return (
    <div className="min-h-screen bg-white">
      {/* ── Hero ── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white py-20">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-32 -right-32 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-72 h-72 bg-pink-500/10 rounded-full blur-3xl" />
        </div>
        <div className="relative container mx-auto px-4 text-center max-w-2xl">
          <span className="inline-block px-4 py-1.5 rounded-full bg-orange-500/20 text-orange-400 text-xs font-semibold uppercase tracking-widest mb-6">
            {t("contact_eyebrow")}
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold leading-tight mb-5">
            {t("contact_h1_prefix")}{" "}
            <span className="bg-gradient-to-r from-orange-400 to-pink-400 bg-clip-text text-transparent">
              {t("contact_h1_highlight")}
            </span>
          </h1>
          <p className="text-gray-300 text-lg">
            {t("contact_hero_desc")}
          </p>
        </div>
      </section>

      {/* ── Contact cards ── */}
      <section className="py-12 bg-gradient-to-b from-orange-50/60 to-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {CONTACT_ITEMS.map(({ icon: Icon, label, value, sub, href, color, bg }) => {
              const inner = (
                <div className={`${bg} rounded-2xl p-5 border border-white hover:shadow-md transition-shadow h-full`}>
                  <div className={`w-10 h-10 rounded-xl bg-white flex items-center justify-center mb-4 shadow-sm`}>
                    <Icon className={`w-5 h-5 ${color}`} />
                  </div>
                  <p className="text-xs text-gray-400 uppercase tracking-wide font-medium mb-1">{label}</p>
                  <p className="font-semibold text-gray-800 text-sm leading-snug">{value}</p>
                  <p className="text-xs text-gray-400 mt-1">{sub}</p>
                </div>
              );
              return href ? (
                <a key={label} href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">{inner}</a>
              ) : (
                <div key={label}>{inner}</div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Form + FAQ ── */}
      <section className="py-12 container mx-auto px-4 max-w-5xl">
        <div className="grid lg:grid-cols-5 gap-10 items-start">

          {/* Form */}
          <div className="lg:col-span-3 bg-white rounded-2xl border border-gray-100 shadow-sm p-8">
            {sent ? (
              <div className="flex flex-col items-center justify-center text-center py-12 gap-4">
                <div className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center">
                  <CheckCircle className="w-8 h-8 text-green-500" />
                </div>
                <h3 className="text-xl font-bold text-gray-800">{t("contact_sent_title")}</h3>
                <p className="text-gray-500 text-sm max-w-sm">
                  {t("contact_sent_desc")}
                </p>
                <button
                  onClick={() => { setSent(false); setForm({ name: "", email: "", subject: "", message: "" }); }}
                  className="mt-4 text-sm text-orange-500 hover:underline font-medium"
                >
                  {t("contact_send_another")}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-gray-800 mb-1">{t("contact_form_title")}</h2>
                  <p className="text-sm text-gray-400">{t("contact_form_desc")}</p>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1.5 block">{t("contact_fname_label")} <span className="text-red-400">*</span></label>
                    <Input
                      value={form.name}
                      onChange={(e) => set("name", e.target.value)}
                      placeholder={t("contact_ph_name")}
                      className={errors.name ? "border-red-400 focus-visible:ring-red-400" : ""}
                    />
                    {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1.5 block">{t("contact_email_field_label")} <span className="text-red-400">*</span></label>
                    <Input
                      type="email"
                      value={form.email}
                      onChange={(e) => set("email", e.target.value)}
                      placeholder={t("contact_ph_email")}
                      className={errors.email ? "border-red-400 focus-visible:ring-red-400" : ""}
                    />
                    {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1.5 block">{t("contact_subject_label")} <span className="text-red-400">*</span></label>
                  <select
                    value={form.subject}
                    onChange={(e) => set("subject", e.target.value)}
                    className={`w-full h-10 rounded-md border px-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400 ${
                      errors.subject ? "border-red-400 focus:ring-red-400" : "border-input"
                    }`}
                  >
                    <option value="">{t("contact_subject_placeholder")}</option>
                    {SUBJECTS.map((s) => <option key={s.key} value={s.label}>{s.label}</option>)}
                  </select>
                  {errors.subject && <p className="text-xs text-red-500 mt-1">{errors.subject}</p>}
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1.5 block">{t("contact_message_label")} <span className="text-red-400">*</span></label>
                  <Textarea
                    value={form.message}
                    onChange={(e) => set("message", e.target.value)}
                    placeholder={t("contact_message_ph")}
                    rows={5}
                    className={errors.message ? "border-red-400 focus-visible:ring-red-400" : ""}
                  />
                  <div className="flex justify-between items-center mt-1">
                    {errors.message
                      ? <p className="text-xs text-red-500">{errors.message}</p>
                      : <span />
                    }
                    <p className={`text-xs ml-auto ${form.message.length > 0 && form.message.length < 20 ? "text-red-400" : "text-gray-400"}`}>
                      {form.message.length} / 1000
                    </p>
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={sending}
                  className="w-full h-11 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-xl flex items-center justify-center gap-2"
                >
                  {sending ? (
                    <span className="flex items-center gap-2">
                      <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
                      {t("contact_sending")}
                    </span>
                  ) : (
                    <span className="flex items-center gap-2"><Send className="w-4 h-4" /> {t("contact_send_btn")}</span>
                  )}
                </Button>
              </form>
            )}
          </div>

          {/* FAQ sidebar */}
          <div className="lg:col-span-2 space-y-5">
            <h3 className="text-lg font-bold text-gray-800">{t("contact_faq_title")}</h3>
            {[
              { q: t("contact_faq_q1"), a: t("contact_faq_a1") },
              { q: t("contact_faq_q2"), a: t("contact_faq_a2") },
              { q: t("contact_faq_q3"), a: t("contact_faq_a3") },
              { q: t("contact_faq_q4"), a: t("contact_faq_a4") },
              { q: t("contact_faq_q5"), a: t("contact_faq_a5") },
            ].map(({ q, a }) => (
              <div key={q} className="bg-gray-50 rounded-xl p-5">
                <p className="font-semibold text-gray-800 text-sm mb-2">{q}</p>
                <p className="text-sm text-gray-500 leading-relaxed">{a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CMS Content (editable in Admin → CMS) ── */}
      {cmsPage?.content && (
        <section className="py-12 container mx-auto px-4 max-w-3xl">
          <div
            className="prose prose-gray max-w-none prose-headings:font-bold prose-headings:text-gray-900 prose-h2:text-2xl prose-h3:text-lg prose-p:text-gray-600 prose-p:leading-relaxed prose-li:text-gray-600 prose-a:text-orange-500 prose-a:no-underline hover:prose-a:underline prose-strong:text-gray-800"
            dangerouslySetInnerHTML={{ __html: cmsPage.content }}
          />
        </section>
      )}
    </div>
  );
}
