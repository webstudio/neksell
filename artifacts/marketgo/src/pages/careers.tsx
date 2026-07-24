import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Briefcase, MapPin, Clock, ArrowRight, Loader2, Users, Globe, Zap, Heart } from "lucide-react";
import { useI18n } from "@/lib/i18n";

async function fetchCmsPage(slug: string) {
  const r = await fetch(`/api/pages/${slug}`);
  if (!r.ok) return null;
  return r.json();
}

export default function Careers() {
  const { t } = useI18n();

  const { data: page, isLoading } = useQuery({
    queryKey: ["cms-page", "careers"],
    queryFn: () => fetchCmsPage("careers"),
    retry: false,
    staleTime: 1000 * 60 * 5,
  });

  const OPEN_ROLES = [
    {
      title: t("careers_role_fullstack"),
      team: t("careers_team_engineering"),
      location: t("careers_location_remote"),
      type: t("careers_type_fulltime"),
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: t("careers_role_designer"),
      team: t("careers_team_design"),
      location: t("careers_location_remote"),
      type: t("careers_type_fulltime"),
      color: "bg-purple-50 text-purple-600",
    },
    {
      title: t("careers_role_marketing"),
      team: t("careers_team_marketing"),
      location: t("careers_loc_au_remote"),
      type: t("careers_type_fulltime"),
      color: "bg-orange-50 text-orange-600",
    },
    {
      title: t("careers_role_seller_mgr"),
      team: t("careers_team_operations"),
      location: t("careers_location_remote"),
      type: t("careers_type_fulltime"),
      color: "bg-green-50 text-green-600",
    },
    {
      title: t("careers_role_analyst"),
      team: t("careers_team_analytics"),
      location: t("careers_location_remote"),
      type: t("careers_type_fulltime"),
      color: "bg-pink-50 text-pink-600",
    },
    {
      title: t("careers_role_support_spec"),
      team: t("careers_team_support"),
      location: t("careers_location_remote"),
      type: t("careers_type_parttime"),
      color: "bg-teal-50 text-teal-600",
    },
  ];

  const PERKS = [
    { icon: Globe, label: t("careers_perk_remote"),   desc: t("careers_perk_remote_desc") },
    { icon: Zap,   label: t("careers_perk_growth"),   desc: t("careers_perk_growth_desc") },
    { icon: Heart, label: t("careers_perk_benefits"), desc: t("careers_perk_benefits_desc") },
    { icon: Users, label: t("careers_perk_team"),     desc: t("careers_perk_team_desc") },
  ];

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
            {t("careers_hiring")}
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold leading-tight mb-6">
            {t("careers_h1")}
          </h1>
          <p className="text-lg text-gray-300 leading-relaxed mb-8">
            {t("careers_hero_desc")}
          </p>
          <a
            href="#open-roles"
            className="inline-flex items-center gap-2 h-12 px-7 rounded-full bg-orange-500 hover:bg-orange-600 text-white font-semibold text-sm transition-colors"
          >
            {t("careers_view_roles")} <ArrowRight className="w-4 h-4" />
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
              <h2 className="text-2xl font-bold text-gray-900 mb-4">{t("careers_why_title")}</h2>
              <p className="text-gray-500 leading-relaxed">
                {t("careers_why_desc")}
              </p>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">{t("careers_no_match_title")}</h2>
              <p className="text-gray-500 leading-relaxed">
                {t("careers_no_match_desc")}
              </p>
            </div>
          </div>
        )}
      </section>

      {/* ── Open Roles ── */}
      <section id="open-roles" className="py-14 bg-gray-50">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="text-center mb-10">
            <span className="text-xs font-semibold uppercase tracking-widest text-orange-500 mb-3 block">{t("careers_openings_eyebrow")}</span>
            <h2 className="text-3xl font-bold text-gray-800">{t("careers_openings_h2")}</h2>
            <p className="text-gray-400 mt-2 text-sm">{t("careers_all_remote")}</p>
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
                  {t("careers_apply")} <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="mx-4 my-14 rounded-2xl bg-gradient-to-r from-orange-500 via-pink-600 to-purple-700 text-white px-8 py-12 text-center">
        <h3 className="text-2xl md:text-3xl font-extrabold mb-3">{t("careers_cta_h3")}</h3>
        <p className="text-gray-200 text-sm mb-8 max-w-md mx-auto">
          {t("careers_cta_desc")}
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <a
            href="mailto:careers@neksell.com"
            className="inline-flex items-center gap-2 h-12 px-8 rounded-full bg-white text-orange-600 hover:bg-orange-50 font-semibold text-sm transition-colors"
          >
            {t("careers_cta_email")} <ArrowRight className="w-4 h-4" />
          </a>
          <Link
            href="/about"
            className="inline-flex items-center gap-2 h-12 px-8 rounded-full border border-white/30 hover:bg-white/10 text-white font-semibold text-sm transition-colors"
          >
            {t("careers_cta_learn")}
          </Link>
        </div>
      </section>
    </div>
  );
}
