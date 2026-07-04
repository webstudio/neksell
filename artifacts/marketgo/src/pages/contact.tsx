import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Mail, Phone, MapPin, Clock, Send, CheckCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

async function fetchCmsPage(slug: string) {
  const r = await fetch(`/api/pages/${slug}`);
  if (!r.ok) return null;
  return r.json();
}

const CONTACT_ITEMS = [
  {
    icon: Mail,
    label: "Email Us",
    value: "support@neksell.com",
    sub: "We reply within 24 hours",
    href: "mailto:support@neksell.com",
    color: "text-orange-500",
    bg: "bg-orange-50",
  },
  {
    icon: Phone,
    label: "Call Us",
    value: "+61 415 080 102",
    sub: "Mon–Fri, 9 AM – 6 PM AEST",
    href: "tel:+61415080102",
    color: "text-blue-500",
    bg: "bg-blue-50",
  },
  {
    icon: MapPin,
    label: "Our Office",
    value: "Australia",
    sub: "Serving customers worldwide",
    href: "https://maps.google.com",
    color: "text-pink-500",
    bg: "bg-pink-50",
  },
  {
    icon: Clock,
    label: "Business Hours",
    value: "Mon – Fri: 9 AM – 6 PM",
    sub: "Weekend: 10 AM – 4 PM",
    href: null,
    color: "text-emerald-500",
    bg: "bg-emerald-50",
  },
];

const SUBJECTS = [
  "General Inquiry",
  "Order Support",
  "Seller Application",
  "Affiliate Program",
  "Technical Issue",
  "Partnership",
  "Press & Media",
  "Other",
];

type FormState = { name: string; email: string; subject: string; message: string };

export default function Contact() {
  const { data: cmsPage } = useQuery({
    queryKey: ["cms-page", "contact-us"],
    queryFn: () => fetchCmsPage("contact-us"),
    retry: false,
    staleTime: 1000 * 60 * 5,
  });

  const [form, setForm] = useState<FormState>({ name: "", email: "", subject: "", message: "" });
  const [sending, setSending] = useState(false);
  const [sent, setSent]       = useState(false);
  const [errors, setErrors]   = useState<Partial<FormState>>({});

  function validate(): boolean {
    const e: Partial<FormState> = {};
    if (!form.name.trim())    e.name    = "Name is required";
    if (!form.email.trim())   e.email   = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Enter a valid email";
    if (!form.subject)        e.subject = "Please select a subject";
    if (!form.message.trim()) e.message = "Message is required";
    else if (form.message.trim().length < 20) e.message = "Message must be at least 20 characters";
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
            Get in Touch
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold leading-tight mb-5">
            We'd love to{" "}
            <span className="bg-gradient-to-r from-orange-400 to-pink-400 bg-clip-text text-transparent">
              hear from you
            </span>
          </h1>
          <p className="text-gray-300 text-lg">
            Have a question, a partnership idea, or need support? Drop us a message and our team will get back to you promptly.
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
                <h3 className="text-xl font-bold text-gray-800">Message sent!</h3>
                <p className="text-gray-500 text-sm max-w-sm">
                  Thanks for reaching out, <strong>{form.name}</strong>. We've received your message and will reply to <strong>{form.email}</strong> within 24 hours.
                </p>
                <button
                  onClick={() => { setSent(false); setForm({ name: "", email: "", subject: "", message: "" }); }}
                  className="mt-4 text-sm text-orange-500 hover:underline font-medium"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-gray-800 mb-1">Send us a message</h2>
                  <p className="text-sm text-gray-400">Fill in the form and we'll get back to you within one business day.</p>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1.5 block">Full Name <span className="text-red-400">*</span></label>
                    <Input
                      value={form.name}
                      onChange={(e) => set("name", e.target.value)}
                      placeholder="Jane Smith"
                      className={errors.name ? "border-red-400 focus-visible:ring-red-400" : ""}
                    />
                    {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1.5 block">Email Address <span className="text-red-400">*</span></label>
                    <Input
                      type="email"
                      value={form.email}
                      onChange={(e) => set("email", e.target.value)}
                      placeholder="jane@example.com"
                      className={errors.email ? "border-red-400 focus-visible:ring-red-400" : ""}
                    />
                    {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1.5 block">Subject <span className="text-red-400">*</span></label>
                  <select
                    value={form.subject}
                    onChange={(e) => set("subject", e.target.value)}
                    className={`w-full h-10 rounded-md border px-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400 ${
                      errors.subject ? "border-red-400 focus:ring-red-400" : "border-input"
                    }`}
                  >
                    <option value="">Select a subject…</option>
                    {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                  {errors.subject && <p className="text-xs text-red-500 mt-1">{errors.subject}</p>}
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1.5 block">Message <span className="text-red-400">*</span></label>
                  <Textarea
                    value={form.message}
                    onChange={(e) => set("message", e.target.value)}
                    placeholder="Tell us how we can help…"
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
                      Sending…
                    </span>
                  ) : (
                    <span className="flex items-center gap-2"><Send className="w-4 h-4" /> Send Message</span>
                  )}
                </Button>
              </form>
            )}
          </div>

          {/* FAQ sidebar */}
          <div className="lg:col-span-2 space-y-5">
            <h3 className="text-lg font-bold text-gray-800">Frequently asked</h3>
            {[
              { q: "How quickly do you respond?", a: "Our support team replies to all inquiries within 24 hours on business days. Urgent order issues are typically resolved within 4 hours." },
              { q: "I have an issue with my order — what should I do?", a: "Head to your Order History, select the affected order, and click 'Get Help'. For unresolved issues, reach us at support@neksell.com." },
              { q: "How do I become a seller on NekSell?", a: "Register for a free account, then navigate to your dashboard and apply for a Seller account. Our team reviews applications within 2 business days." },
              { q: "Is the affiliate program open to everyone?", a: "Yes! Any registered user can apply to our affiliate program from their account dashboard and start earning commissions immediately after approval." },
              { q: "How do I report a fraudulent listing?", a: "Click the 'Report' flag on any product or seller page. Our Trust & Safety team reviews all reports within 48 hours." },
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
