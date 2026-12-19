import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { BlogArchiveView } from "@/components/BlogArchiveView";
import { getTotalBlogPages } from "@/lib/blogs";
import { buildPageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  const totalPages = getTotalBlogPages();
  return Array.from({ length: Math.max(0, totalPages - 1) }, (_, idx) => ({
    page: String(idx + 2),
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ page: string }>;
}): Promise<Metadata> {
  const { page } = await params;
  const pageNum = Number(page);
  const totalPages = getTotalBlogPages();

  if (!Number.isInteger(pageNum) || pageNum < 2 || pageNum > totalPages) {
    return {};
  }

  return buildPageMetadata({
    title: `GitHub AI & Engineering Intelligence Blog: Page ${pageNum}`,
    description: `Page ${pageNum} of the RepoMind AI blog covering GitHub commit analysis, AST code intelligence, risk scoring, and executive reporting.`,
    path: `/blog/page/${pageNum}`,
  });
}

export default async function BlogPaginatedPage({
  params,
}: {
  params: Promise<{ page: string }>;
}) {
  const { page } = await params;
  const pageNum = Number(page);

  if (pageNum === 1) {
    redirect("/blog");
  }

  const totalPages = getTotalBlogPages();
  if (!Number.isInteger(pageNum) || pageNum < 2 || pageNum > totalPages) {
    notFound();
  }

  return <BlogArchiveView page={pageNum} />;
}
