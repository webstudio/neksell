import { useRoute } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { FileText, Calendar } from "lucide-react";

async function fetchPage(slug: string) {
  const r = await fetch(`/api/pages/${slug}`);
  if (!r.ok) throw new Error("Page not found");
  return r.json();
}

export default function CmsPage() {
  const [, params] = useRoute("/pages/:slug");
  const slug = params?.slug ?? "";

  const { data: page, isLoading, isError } = useQuery({
    queryKey: ["cms-page", slug],
    queryFn: () => fetchPage(slug),
    enabled: !!slug,
    retry: false,
  });

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-20 max-w-3xl">
        <div className="space-y-4 animate-pulse">
          <div className="h-8 w-64 bg-gray-200 rounded" />
          <div className="h-4 w-40 bg-gray-100 rounded" />
          <div className="space-y-2 mt-8">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className={`h-4 bg-gray-100 rounded ${i % 3 === 2 ? "w-3/4" : "w-full"}`} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (isError || !page) {
    return (
      <div className="container mx-auto px-4 py-20 max-w-3xl text-center">
        <FileText className="w-16 h-16 mx-auto mb-4 text-gray-300" />
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Page not found</h1>
        <p className="text-gray-500">This page doesn't exist or is not published yet.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <div className="mb-8 pb-6 border-b border-gray-100">
        <h1 className="text-3xl font-bold text-gray-900 mb-3">{page.title}</h1>
        {page.updated_at && (
          <div className="flex items-center gap-1.5 text-sm text-gray-400">
            <Calendar className="w-4 h-4" />
            <span>Last updated {new Date(page.updated_at).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</span>
          </div>
        )}
      </div>

      {page.content ? (
        <div
          className="prose prose-gray max-w-none prose-headings:font-bold prose-headings:text-gray-900 prose-h2:text-xl prose-h3:text-lg prose-p:text-gray-600 prose-p:leading-relaxed prose-li:text-gray-600 prose-a:text-orange-500 prose-a:no-underline hover:prose-a:underline prose-strong:text-gray-800"
          dangerouslySetInnerHTML={{ __html: page.content }}
        />
      ) : (
        <p className="text-gray-400 italic">No content available for this page.</p>
      )}
    </div>
  );
}
