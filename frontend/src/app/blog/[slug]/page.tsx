import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Calendar, Clock } from "lucide-react";
import { BLOG_POSTS, getRelatedPosts } from "@/lib/blogs";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { buildArticleJsonLd, buildPageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = BLOG_POSTS.find((p) => p.slug === slug);
  if (!post) return {};

  return buildPageMetadata({
    title: post.title,
    description: post.description,
    path: `/blog/${post.slug}`,
    keywords: post.keywords,
    type: "article",
    publishedTime: post.publishedAt,
    modifiedTime: post.updatedAt || post.publishedAt,
    authors: [post.author],
  });
}

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = BLOG_POSTS.find((p) => p.slug === slug);
  if (!post) notFound();

  const relatedPosts = getRelatedPosts(post, 3);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <JsonLd
        data={buildArticleJsonLd({
          title: post.title,
          description: post.description,
          path: `/blog/${post.slug}`,
          publishedAt: post.publishedAt,
          modifiedAt: post.updatedAt || post.publishedAt,
          author: post.author,
          category: post.category,
          keywords: post.keywords,
        })}
      />
      <PublicHeader />

      <main className="flex-1 max-w-3xl mx-auto w-full px-4 sm:px-6 py-10 sm:py-14 space-y-8">
        <Breadcrumbs
          items={[
            { name: "Blog", path: "/blog" },
            { name: post.category, path: `/blog/${post.slug}` },
          ]}
        />

        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to all articles
        </Link>

        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
            <span className="font-semibold bg-indigo-100 text-indigo-700 px-2.5 py-0.5 rounded-full">
              {post.category}
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              {post.publishedAt}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {post.readTime}
            </span>
          </div>

          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 leading-tight">
            {post.title}
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">{post.description}</p>
        </header>

        <article className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-sm space-y-6">
          {post.sections.map((sec) => (
            <section key={sec.heading} className="space-y-3">
              <h2 className="text-xl font-bold text-slate-900">{sec.heading}</h2>
              {sec.paragraphs.map((p, idx) => (
                <p key={idx} className="text-sm md:text-base text-slate-700 leading-relaxed">
                  {p}
                </p>
              ))}
            </section>
          ))}

          {post.relatedSolution && (
            <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-500 font-medium">Related Platform Capability:</span>
              <Link
                href={post.relatedSolution.href}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:underline"
              >
                {post.relatedSolution.label}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          )}
        </article>

        {/* Related Articles for Internal Topic Clustering */}
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Related Articles</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {relatedPosts.map((rel) => (
              <Link
                key={rel.slug}
                href={`/blog/${rel.slug}`}
                className="bg-white border border-slate-200 hover:border-indigo-300 rounded-xl p-4 space-y-2 transition-colors"
              >
                <span className="text-[11px] font-semibold text-indigo-600">{rel.category}</span>
                <div className="text-sm font-bold text-slate-900 leading-snug line-clamp-2">
                  {rel.title}
                </div>
                <div className="text-xs text-slate-500">{rel.readTime}</div>
              </Link>
            ))}
          </div>
        </section>

        <section className="bg-slate-950 text-white rounded-2xl p-6 md:p-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold">Try RepoMind AI on your GitHub repository</h2>
            <p className="text-xs text-slate-300 mt-1">
              Get plain-English commit explanations and executive reports in minutes.
            </p>
          </div>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-5 py-2.5 rounded-xl text-sm shrink-0"
          >
            Get Started
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
