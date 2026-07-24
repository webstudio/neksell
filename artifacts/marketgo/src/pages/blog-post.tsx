import { Link, useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, Calendar, User, ArrowLeft, Tag } from "lucide-react";
import { useI18n } from "@/lib/i18n";

type BlogPost = {
  id: number; slug: string; title: string; excerpt: string | null;
  content: string | null; cover_image: string | null; author_name: string | null;
  status: string; seo_title: string | null; seo_description: string | null;
  seo_keywords: string | null; published_at: string | null;
};

export default function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const { t, lang } = useI18n();

  const { data: post, isLoading, isError } = useQuery<BlogPost>({
    queryKey: ["blog-post", slug, lang],
    queryFn: async () => {
      const langParam = lang && lang !== "en" ? `?lang=${lang}` : "";
      const r = await fetch(`/api/blog/${slug}${langParam}`);
      if (!r.ok) throw new Error("Post not found");
      return r.json();
    },
    retry: false,
  });

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 space-y-4">
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="aspect-[16/9] w-full rounded-2xl" />
        <div className="space-y-3 pt-4">
          {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-4 w-full" />)}
        </div>
      </div>
    );
  }

  if (isError || !post) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <BookOpen className="w-14 h-14 text-gray-200 mx-auto mb-4" />
        <h1 className="text-2xl font-bold text-gray-700">{t("blog_post_not_found")}</h1>
        <p className="text-gray-400 mt-2">{t("blog_post_not_found_desc")}</p>
        <Link href="/blog" className="mt-6 inline-flex items-center gap-2 text-orange-500 hover:underline font-medium">
          <ArrowLeft className="w-4 h-4" /> {t("blog_back")}
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* SEO meta (injected via document title) */}
      {typeof document !== "undefined" && (
        (() => {
          document.title = post.seo_title || post.title || "Blog — NekSell";
          const desc = document.querySelector("meta[name='description']");
          if (desc) desc.setAttribute("content", post.seo_description || post.excerpt || "");
          return null;
        })()
      )}

      {/* Cover */}
      {post.cover_image && (
        <div className="w-full max-h-[480px] overflow-hidden">
          <img src={post.cover_image} alt={post.title} className="w-full h-full object-cover" />
        </div>
      )}

      <div className="max-w-3xl mx-auto px-4 py-12">
        {/* Breadcrumb */}
        <Link href="/blog" className="inline-flex items-center gap-1.5 text-sm text-orange-500 hover:underline mb-6 font-medium">
          <ArrowLeft className="w-4 h-4" /> {t("footer_blog")}
        </Link>

        {/* Title */}
        <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 leading-tight mb-4">{post.title}</h1>

        {/* Meta row */}
        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400 pb-6 mb-8 border-b border-gray-100">
          {post.author_name && (
            <span className="flex items-center gap-1.5"><User className="w-4 h-4" />{post.author_name}</span>
          )}
          {post.published_at && (
            <span className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4" />
              {new Date(post.published_at).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
            </span>
          )}
          {post.seo_keywords && (
            <span className="flex items-center gap-1.5 text-orange-400">
              <Tag className="w-3.5 h-3.5" />
              {post.seo_keywords}
            </span>
          )}
        </div>

        {/* Excerpt */}
        {post.excerpt && (
          <p className="text-lg text-gray-600 leading-relaxed mb-8 font-medium border-l-4 border-orange-400 pl-4">{post.excerpt}</p>
        )}

        {/* Content */}
        {post.content ? (
          <div
            className="prose prose-lg prose-gray max-w-none prose-headings:font-bold prose-a:text-orange-500 prose-a:no-underline hover:prose-a:underline prose-img:rounded-xl"
            dangerouslySetInnerHTML={{ __html: post.content }}
          />
        ) : (
          <p className="text-gray-400 italic">{t("blog_no_content")}</p>
        )}

        {/* Footer nav */}
        <div className="mt-12 pt-8 border-t border-gray-100">
          <Link href="/blog" className="inline-flex items-center gap-2 text-orange-500 hover:underline font-medium">
            <ArrowLeft className="w-4 h-4" /> {t("blog_back_all")}
          </Link>
        </div>
      </div>
    </div>
  );
}
