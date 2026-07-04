import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Briefcase, MapPin, Clock, ArrowRight, Loader2, Users, Globe, Zap, Heart } from "lucide-react";

async function fetchCmsPage(slug: string) {
  const r = await fetch(`/api/pages/${slug}`);
  if (!r.ok) return null;
  return r.json();
}

const OPEN_ROLES = [
  {
    title: "Senior Full-Stack Engineer",
    team: "Engineering",
    location: "Remote",
    type: "Full-time",
    color: "bg-blue-50 text-blue-600",
  },
  {
    title: "Product Designer (UI/UX)",
    team: "Design",
    location: "Remote",
    type: "Full-time",
    color: "bg-purple-50 text-purple-600",
  },
  {
    title: "Growth Marketing Manager",
    team: "Marketing",
    location: "Australia / Remote",
    type: "Full-time",
    color: "bg-orange-50 text-orange-600",
  },
  {
    title: "Seller Success Manager",
    team: "Operations",
    location: "Remote",
    type: "Full-time",
    color: "bg-green-50 text-green-600",
  },
  {
    title: "Data Analyst",
    team: "Analytics",
    location: "Remote",
    type: "Full-time",
    color: "bg-pink-50 text-pink-600",
  },
  {
    title: "Customer Support Specialist",
    team: "Support",
    location: "Remote",
    type: "Part-time / Full-time",
    color: "bg-teal-50 text-teal-600",
  },
];

const PERKS = [
  { icon: Globe, label: "Remote-first",       desc: "Work from anywhere in the world" },
  { icon: Zap,   label: "Fast growth",         desc: "Real ownership, real impact from day one" },
  { icon: Heart, label: "Great benefits",      desc: "$2K learning budget, unlimited PTO, full health cover" },
  { icon: Users, label: "Diverse team",        desc: "30+ nationalities, inclusive by design" },
];

export default function Careers() {
  const { data: page, isLoading } = useQuery({
    queryKey: ["cms-page", "careers"],
    queryFn: () => fetchCmsPage("careers"),
    retry: false,
    staleTime: 1000 * 60 * 5,
  });

  return (
    <div className="min-h-screen bg-white">
      {/* ── Hero ── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white py-24">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-32 -left-32 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
        </div>
        <div className="relative container mx-auto px-4 text-center max-w-3xl">
          <span className="inline-block px-4 py-1.5 rounded-full bg-orange-500/20 text-orange-400 text-xs font-semibold uppercase tracking-widest mb-6">
            We're Hiring
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold leading-tight mb-6">
            Build the future of{" "}
            <span className="bg-gradient-to-r from-orange-400 to-pink-400 bg-clip-text text-transparent">
              global commerce
            </span>
          </h1>
          <p className="text-lg text-gray-300 leading-relaxed mb-8">
            Join a team of curious, driven people building a marketplace that empowers
            millions of buyers and sellers across 47 countries.
          </p>
          <a
            href="#open-roles"
            className="inline-flex items-center gap-2 h-12 px-7 rounded-full bg-orange-500 hover:bg-orange-600 text-white font-semibold text-sm transition-colors"
          >
            View Open Roles <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </section>

      {/* ── Perks ── */}
      <section className="py-14 bg-gradient-to-b from-orange-50/60 to-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {PERKS.map(({ icon: Icon, label, desc }) => (
              <div key={label} className="text-center p-6 bg-white rounded-2xl border border-gray-100 shadow-sm">
                <div className="w-12 h-12 rounded-xl bg-orange-50 flex items-center justify-center mx-auto mb-4">
                  <Icon className="w-6 h-6 text-orange-500" />
                </div>
                <p className="font-bold text-gray-800 text-sm mb-1">{label}</p>
                <p className="text-xs text-gray-400 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CMS Content ── */}
      <section className="py-14 container mx-auto px-4 max-w-3xl">
        {isLoading ? (
          <div className="flex justify-center py-10">
            <Loader2 className="w-6 h-6 animate-spin text-orange-400" />
          </div>
        ) : page?.content ? (
          <div
            className="prose prose-gray max-w-none prose-headings:font-bold prose-headings:text-gray-900 prose-h2:text-2xl prose-h3:text-lg prose-p:text-gray-600 prose-p:leading-relaxed prose-li:text-gray-600 prose-a:text-orange-500 prose-a:no-underline hover:prose-a:underline prose-strong:text-gray-800"
            dangerouslySetInnerHTML={{ __html: page.content }}
          />
        ) : (
          <div className="space-y-8">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Why Work at NekSell?</h2>
              <p className="text-gray-500 leading-relaxed">
                We're building tools that give real economic power to entrepreneurs around the world. Every feature we ship reaches millions of people — that responsibility drives us to do our best work every day.
              </p>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Don't See a Match?</h2>
              <p className="text-gray-500 leading-relaxed">
                We're always looking for exceptional people. Send your CV to{" "}
                <a href="mailto:careers@neksell.com" className="text-orange-500 hover:underline font-medium">careers@neksell.com</a>{" "}
                with a note about what you'd love to work on.
              </p>
            </div>
          </div>
        )}
      </section>

      {/* ── Open Roles ── */}
      <section id="open-roles" className="py-14 bg-gray-50">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="text-center mb-10">
            <span className="text-xs font-semibold uppercase tracking-widest text-orange-500 mb-3 block">Current Openings</span>
            <h2 className="text-3xl font-bold text-gray-800">Open positions</h2>
            <p className="text-gray-400 mt-2 text-sm">All roles are fully remote unless stated otherwise.</p>
          </div>

          <div className="space-y-3">
            {OPEN_ROLES.map((role) => (
              <div
                key={role.title}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center justify-between group hover:shadow-md transition-shadow"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${role.color}`}>
                    <Briefcase className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">{role.title}</p>
                    <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                      <span className="flex items-center gap-1"><Users className="w-3 h-3" />{role.team}</span>
                      <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{role.location}</span>
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{role.type}</span>
                    </div>
                  </div>
                </div>
                <a
                  href={`mailto:careers@neksell.com?subject=Application: ${encodeURIComponent(role.title)}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-orange-50 text-orange-600 hover:bg-orange-100 text-sm font-medium transition-colors shrink-0"
                >
                  Apply <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="mx-4 my-14 rounded-2xl bg-gradient-to-r from-orange-500 via-pink-600 to-purple-700 text-white px-8 py-12 text-center">
        <h3 className="text-2xl md:text-3xl font-extrabold mb-3">Ready to make an impact?</h3>
        <p className="text-gray-200 text-sm mb-8 max-w-md mx-auto">
          No lengthy application process. Just a conversation with our team about what you can build together.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <a
            href="mailto:careers@neksell.com"
            className="inline-flex items-center gap-2 h-12 px-8 rounded-full bg-white text-orange-600 hover:bg-orange-50 font-semibold text-sm transition-colors"
          >
            Email careers@neksell.com <ArrowRight className="w-4 h-4" />
          </a>
          <Link
            href="/about"
            className="inline-flex items-center gap-2 h-12 px-8 rounded-full border border-white/30 hover:bg-white/10 text-white font-semibold text-sm transition-colors"
          >
            Learn about us
          </Link>
        </div>
      </section>
    </div>
  );
}
