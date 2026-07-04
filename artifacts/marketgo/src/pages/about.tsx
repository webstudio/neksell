import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { ArrowRight, ShoppingBag, Users, Globe, Star, Shield, Zap, Heart } from "lucide-react";

async function fetchCmsPage(slug: string) {
  const r = await fetch(`/api/pages/${slug}`);
  if (!r.ok) return null;
  return r.json();
}

const STATS = [
  { label: "Active Sellers",   value: "10,000+", icon: ShoppingBag },
  { label: "Happy Buyers",     value: "500,000+", icon: Users },
  { label: "Countries Served", value: "47",        icon: Globe },
  { label: "Products Listed",  value: "2M+",       icon: Star },
];

const VALUES = [
  {
    icon: Shield,
    title: "Trust & Safety",
    desc: "Every seller is verified. Every transaction is protected. Shop with total confidence knowing your money and data are secure.",
    color: "from-blue-50 to-indigo-50",
    iconColor: "text-blue-500",
    iconBg: "bg-blue-100",
  },
  {
    icon: Zap,
    title: "Speed & Simplicity",
    desc: "From discovery to doorstep in days, not weeks. Our streamlined checkout, smart search, and instant seller tools make commerce effortless.",
    color: "from-orange-50 to-amber-50",
    iconColor: "text-orange-500",
    iconBg: "bg-orange-100",
  },
  {
    icon: Heart,
    title: "Community First",
    desc: "We believe in empowering local entrepreneurs alongside global brands. Every purchase supports real people and real businesses.",
    color: "from-pink-50 to-rose-50",
    iconColor: "text-pink-500",
    iconBg: "bg-pink-100",
  },
  {
    icon: Globe,
    title: "Global Reach",
    desc: "NekSell connects buyers and sellers across 47 countries with multi-currency support, local payment methods, and worldwide shipping.",
    color: "from-green-50 to-emerald-50",
    iconColor: "text-emerald-500",
    iconBg: "bg-emerald-100",
  },
];

const TEAM = [
  { name: "Alexandra Chen",   role: "Co-founder & CEO",     avatar: "AC", bg: "from-orange-400 to-pink-500" },
  { name: "Marcus Rivera",    role: "Co-founder & CTO",     avatar: "MR", bg: "from-blue-400 to-indigo-500" },
  { name: "Priya Nair",       role: "Head of Product",      avatar: "PN", bg: "from-purple-400 to-pink-500" },
  { name: "James Okafor",     role: "Head of Operations",   avatar: "JO", bg: "from-green-400 to-teal-500" },
];

export default function About() {
  const { data: cmsPage } = useQuery({
    queryKey: ["cms-page", "about-us"],
    queryFn: () => fetchCmsPage("about-us"),
    retry: false,
    staleTime: 1000 * 60 * 5,
  });

  return (
    <div className="min-h-screen bg-white">
      {/* ── Hero ── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white py-24">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-32 -left-32 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl" />
        </div>
        <div className="relative container mx-auto px-4 text-center max-w-3xl">
          <span className="inline-block px-4 py-1.5 rounded-full bg-orange-500/20 text-orange-400 text-xs font-semibold uppercase tracking-widest mb-6">
            Our Story
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold leading-tight mb-6">
            The marketplace built for{" "}
            <span className="bg-gradient-to-r from-orange-400 to-pink-400 bg-clip-text text-transparent">
              everyone
            </span>
          </h1>
          <p className="text-lg text-gray-300 leading-relaxed mb-8">
            NekSell was born from a simple idea: buying and selling online should be fast, safe, and fair — for boutique sellers, global brands, and everyday shoppers alike.
          </p>
          <Link
            href="/sellers"
            className="inline-flex items-center gap-2 h-12 px-7 rounded-full bg-orange-500 hover:bg-orange-600 text-white font-semibold text-sm transition-colors"
          >
            Browse Sellers <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* ── Stats ── */}
      <section className="py-16 bg-gradient-to-b from-orange-50/60 to-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {STATS.map(({ label, value, icon: Icon }) => (
              <div key={label} className="text-center p-6 bg-white rounded-2xl border border-gray-100 shadow-sm">
                <div className="w-12 h-12 rounded-xl bg-orange-50 flex items-center justify-center mx-auto mb-4">
                  <Icon className="w-6 h-6 text-orange-500" />
                </div>
                <p className="text-3xl font-extrabold text-gray-800 mb-1">{value}</p>
                <p className="text-sm text-gray-500">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Mission ── */}
      <section className="py-16 container mx-auto px-4 max-w-4xl">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            {cmsPage?.content ? (
              <div
                className="prose prose-gray max-w-none prose-headings:font-bold prose-headings:text-gray-900 prose-h2:text-2xl prose-h3:text-lg prose-p:text-gray-600 prose-p:leading-relaxed prose-li:text-gray-600 prose-a:text-orange-500 prose-a:no-underline hover:prose-a:underline prose-strong:text-gray-800"
                dangerouslySetInnerHTML={{ __html: cmsPage.content }}
              />
            ) : (
              <>
                <span className="text-xs font-semibold uppercase tracking-widest text-orange-500 mb-3 block">Our Mission</span>
                <h2 className="text-3xl font-bold text-gray-800 mb-5 leading-snug">
                  Empowering commerce at every scale
                </h2>
                <p className="text-gray-500 leading-relaxed mb-4">
                  We started NekSell in 2026 with a team of four people and a shared frustration: existing marketplaces charged too much, protected too little, and moved too slowly.
                </p>
                <p className="text-gray-500 leading-relaxed mb-4">
                  Today, NekSell powers hundreds of thousands of transactions every month across 47 countries. Our platform gives sellers powerful tools — analytics, affiliate programs, and ad placements — while giving buyers the transparency and security they deserve.
                </p>
                <p className="text-gray-500 leading-relaxed">
                  Whether you're a solo artisan selling handmade goods or a brand scaling to new markets, NekSell is built for you.
                </p>
              </>
            )}
          </div>
          <div className="relative">
            <div className="aspect-square rounded-3xl bg-gradient-to-br from-orange-500 via-pink-600 to-purple-700 p-1">
              <div className="w-full h-full rounded-3xl bg-white flex flex-col items-center justify-center gap-6 p-8">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-orange-400 to-pink-500 flex items-center justify-center shadow-lg">
                  <ShoppingBag className="w-10 h-10 text-white" />
                </div>
                <div className="text-center">
                  <p className="text-2xl font-extrabold text-gray-800">Since 2026</p>
                  <p className="text-gray-400 text-sm mt-1">Building the future of commerce</p>
                </div>
                <div className="flex gap-3 flex-wrap justify-center">
                  {["Trusted", "Fast", "Fair", "Global"].map((tag) => (
                    <span key={tag} className="px-3 py-1 bg-orange-50 text-orange-600 rounded-full text-xs font-medium">{tag}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Values ── */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <span className="text-xs font-semibold uppercase tracking-widest text-orange-500 mb-3 block">What We Stand For</span>
            <h2 className="text-3xl font-bold text-gray-800">Our core values</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {VALUES.map(({ icon: Icon, title, desc, color, iconColor, iconBg }) => (
              <div key={title} className={`bg-gradient-to-br ${color} rounded-2xl p-6 border border-white`}>
                <div className={`w-12 h-12 rounded-xl ${iconBg} flex items-center justify-center mb-5`}>
                  <Icon className={`w-6 h-6 ${iconColor}`} />
                </div>
                <h3 className="font-bold text-gray-800 mb-2">{title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Team ── */}
      <section className="py-16 container mx-auto px-4">
        <div className="text-center mb-12">
          <span className="text-xs font-semibold uppercase tracking-widest text-orange-500 mb-3 block">The People Behind NekSell</span>
          <h2 className="text-3xl font-bold text-gray-800">Meet our team</h2>
          <p className="text-gray-500 mt-3 max-w-xl mx-auto text-sm">A diverse group of commerce obsessives, engineers, and designers united by the mission to make global trade accessible to all.</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl mx-auto">
          {TEAM.map(({ name, role, avatar, bg }) => (
            <div key={name} className="text-center group">
              <div className={`w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br ${bg} flex items-center justify-center text-white font-bold text-xl shadow-md group-hover:scale-105 transition-transform mb-4`}>
                {avatar}
              </div>
              <p className="font-semibold text-gray-800 text-sm">{name}</p>
              <p className="text-xs text-gray-400 mt-0.5">{role}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="mx-4 mb-16 rounded-2xl bg-gradient-to-r from-orange-500 via-pink-600 to-purple-700 text-white px-8 py-12 text-center">
        <h3 className="text-2xl md:text-3xl font-extrabold mb-3">Ready to join NekSell?</h3>
        <p className="text-gray-200 text-sm mb-8 max-w-md mx-auto">Start buying or selling today. It takes less than 2 minutes to create an account.</p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/register"
            className="inline-flex items-center gap-2 h-12 px-8 rounded-full bg-white text-orange-600 hover:bg-orange-50 font-semibold text-sm transition-colors"
          >
            Create Free Account <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 h-12 px-8 rounded-full border border-white/30 hover:bg-white/10 text-white font-semibold text-sm transition-colors"
          >
            Contact Us
          </Link>
        </div>
      </section>
    </div>
  );
}
