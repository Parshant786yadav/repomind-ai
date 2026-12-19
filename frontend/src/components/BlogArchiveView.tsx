import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, Calendar, Clock } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { BLOG_POSTS, getPaginatedBlogPosts, getTotalBlogPages } from "@/lib/blogs";

export function BlogArchiveView({ page }: { page: number }) {
  const totalPages = getTotalBlogPages();
  const posts = getPaginatedBlogPosts(page);
  const breadcrumbItems =
    page === 1
      ? [{ name: "Blog", path: "/blog" }]
      : [
          { name: "Blog", path: "/blog" },
          { name: `Page ${page}`, path: `/blog/page/${page}` },
        ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <PublicHeader />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-10 sm:py-14 space-y-10">
        <Breadcrumbs items={breadcrumbItems} />

        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 bg-indigo-100 text-indigo-700 text-xs font-semibold px-3 py-1 rounded-full">
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            {BLOG_POSTS.length} Engineering &amp; AI Guides
          </div>
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-slate-900">
            RepoMind AI Blog{page > 1 ? `: Page ${page}` : ""}
          </h1>
          <p className="text-slate-600 text-base">
            Guides, tutorials, and architecture insights on AI GitHub commit analysis, plain-English code change explanations, AST + RAG codebase intelligence, and executive engineering reporting.
          </p>
        </div>

        {/* Solution Topic Shortcuts for Internal Linking */}
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
          {[
            { href: "/github-commit-analyzer", label: "GitHub Commit Analyzer" },
            { href: "/code-change-explainer", label: "AI Code Change Explainer" },
            { href: "/developer-activity-reports", label: "Developer Activity Reports" },
            { href: "/repository-impact-analysis", label: "Code Impact Analysis" },
            { href: "/codebase-intelligence", label: "Codebase Intelligence" },
          ].map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="px-3 py-1.5 rounded-full bg-white border border-slate-200 text-slate-700 hover:border-indigo-400 hover:text-indigo-700 font-medium transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <article
              key={post.slug}
              className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold bg-indigo-50 text-indigo-700 px-2.5 py-0.5 rounded-full">
                    {post.category}
                  </span>
                  <span className="text-slate-500 inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {post.readTime}
                  </span>
                </div>

                <h2 className="text-lg font-bold text-slate-900 leading-snug">
                  <Link href={`/blog/${post.slug}`} className="hover:text-indigo-600 transition-colors">
                    {post.title}
                  </Link>
                </h2>

                <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed">
                  {post.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3 w-3" aria-hidden="true" />
                  {post.publishedAt}
                </span>
                <Link
                  href={`/blog/${post.slug}`}
                  className="text-indigo-600 font-semibold inline-flex items-center gap-1 hover:underline"
                >
                  Read article
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>

        {/* Clean Server Pagination Navigation */}
        {totalPages > 1 && (
          <nav aria-label="Blog pagination" className="flex items-center justify-center gap-2 pt-4">
            {page > 1 ? (
              <Link
                href={page === 2 ? "/blog" : `/blog/page/${page - 1}`}
                rel="prev"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Previous
              </Link>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-100 text-sm font-medium text-slate-400">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Previous
              </span>
            )}

            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => {
              const href = pageNum === 1 ? "/blog" : `/blog/page/${pageNum}`;
              const active = pageNum === page;
              return (
                <Link
                  key={pageNum}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`px-3.5 py-2 rounded-lg text-sm font-semibold border transition-colors ${
                    active
                      ? "bg-indigo-600 border-indigo-600 text-white"
                      : "bg-white border-slate-300 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {pageNum}
                </Link>
              );
            })}

            {page < totalPages ? (
              <Link
                href={`/blog/page/${page + 1}`}
                rel="next"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Next
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-100 text-sm font-medium text-slate-400">
                Next
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            )}
          </nav>
        )}
      </main>

      <PublicFooter />
    </div>
  );
}
