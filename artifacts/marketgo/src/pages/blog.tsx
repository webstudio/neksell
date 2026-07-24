import { useState } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { BookOpen, Search, Calendar, User, ArrowRight } from "lucide-react";
import { useI18n } from "@/lib/i18n";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

type BlogPost = {
  id: number; slug: string; title: string; excerpt: string | null;
  cover_image: string | null; author_name: string | null;
  status: string; published_at: string | null;
};

type BlogListResp = { posts: BlogPost[]; total: number; page: number; limit: number };

function PostCard({ post, readMoreLabel }: { post: BlogPost; readMoreLabel: string }) {
  return (
    <Link href={`${BASE}/blog/${post.slug}`} className="group block bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:border-orange-200 overflow-hidden transition-all">
      {post.cover_image ? (
        <div className="aspect-[16/9] overflow-hidden">
          <img src={post.cover_image} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        </div>
      ) : (
        <div className="aspect-[16/9] bg-gradient-to-br from-orange-50 to-amber-50 flex items-center justify-center">
          <BookOpen className="w-10 h-10 text-orange-200" />
        </div>
      )}
      <div className="p-5">
        <h2 className="font-bold text-gray-800 text-lg leading-snug group-hover:text-orange-500 transition-colors line-clamp-2">{post.title}</h2>
        {post.excerpt && <p className="text-sm text-gray-500 mt-2 line-clamp-2">{post.excerpt}</p>}
        <div className="flex items-center gap-4 mt-4 text-xs text-gray-400">
          {post.author_name && (
            <span className="flex items-center gap-1"><User className="w-3.5 h-3.5" />{post.author_name}</span>
          )}
          {post.published_at && (
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              {new Date(post.published_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
            </span>
          )}
        </div>
        <div className="mt-4 flex items-center gap-1 text-sm font-medium text-orange-500 group-hover:gap-2 transition-all">
          {readMoreLabel} <ArrowRight className="w-3.5 h-3.5" />
        </div>
      </div>
    </Link>
  );
}

export default function Blog() {
  const { t, lang } = useI18n();
  const [search, setSearch] = useState("");
  const [searchQ, setSearchQ] = useState("");

  const { data, isLoading } = useQuery<BlogListResp>({
    queryKey: ["blog", searchQ, lang],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchQ) params.set("search", searchQ);
      if (lang && lang !== "en") params.set("lang", lang);
      const qs = params.toString();
      const url = `/api/blog${qs ? `?${qs}` : ""}`;
      const r = await fetch(url);
      return r.json();
    },
  });

  const posts = data?.posts ?? [];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchQ(search.trim());
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <div className="bg-gradient-to-br from-orange-500 via-orange-400 to-amber-400 py-16 px-4 text-center text-white">
        <div className="flex items-center justify-center gap-2 mb-4">
          <BookOpen className="w-6 h-6" />
          <span className="text-orange-100 text-sm font-medium uppercase tracking-widest">{t("blog_brand")}</span>
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold mb-4">{t("blog_h1")}</h1>
        <p className="text-orange-100 text-lg max-w-md mx-auto mb-8">{t("blog_desc")}</p>

        <form onSubmit={handleSearch} className="max-w-md mx-auto relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            className="pl-10 pr-16 h-12 rounded-full bg-white text-gray-800 placeholder:text-gray-400 border-0 shadow-lg"
            placeholder={t("blog_search_ph")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 h-8 px-4 bg-orange-500 text-white text-sm font-medium rounded-full hover:bg-orange-600 transition-colors">
            {t("search")}
          </button>
        </form>
      </div>

      {/* Posts grid */}
      <div className="container mx-auto px-4 py-12">
        {searchQ && (
          <div className="mb-6 flex items-center gap-2 text-sm text-gray-500">
            <span>{t("blog_results_for")} <strong className="text-gray-800">"{searchQ}"</strong></span>
            <button onClick={() => { setSearch(""); setSearchQ(""); }} className="text-orange-500 hover:underline">{t("blog_clear")}</button>
          </div>
        )}

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                <Skeleton className="aspect-[16/9] w-full rounded-none" />
                <div className="p-5 space-y-3">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-20">
            <BookOpen className="w-14 h-14 text-gray-200 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-500">{searchQ ? t("blog_no_posts_found") : t("blog_no_posts")}</h2>
            <p className="text-gray-400 mt-2">{searchQ ? t("blog_try_different") : t("blog_check_back")}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => <PostCard key={post.id} post={post} readMoreLabel={t("blog_read_more")} />)}
          </div>
        )}
      </div>
    </div>
  );
}
