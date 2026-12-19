import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, Scale } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { COMPARISONS } from "@/lib/comparisons";
import { buildPageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return COMPARISONS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cmp = COMPARISONS.find((c) => c.slug === slug);
  if (!cmp) return {};

  return buildPageMetadata({
    title: cmp.metaTitle,
    description: cmp.metaDescription,
    path: `/compare/${cmp.slug}`,
    keywords: cmp.keywords,
  });
}

export default async function ComparisonDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const cmp = COMPARISONS.find((c) => c.slug === slug);
  if (!cmp) notFound();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <PublicHeader />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 py-10 sm:py-14 space-y-10">
        <Breadcrumbs
          items={[
            { name: "Compare", path: "/compare" },
            { name: cmp.competitorLabel, path: `/compare/${cmp.slug}` },
          ]}
        />

        <header className="space-y-4 max-w-3xl">
          <Link
            href="/compare"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            All Comparisons
          </Link>
          <div className="inline-flex items-center gap-2 bg-indigo-100 text-indigo-700 text-xs font-semibold px-3 py-1 rounded-full ml-3">
            <Scale className="h-3.5 w-3.5" aria-hidden="true" />
            Evaluation Guide
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-tight">
            {cmp.title}
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">{cmp.intro}</p>
        </header>

        <section className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="bg-slate-950 text-white">
                <tr>
                  <th className="py-3.5 px-5 font-semibold">Capability</th>
                  <th className="py-3.5 px-5 font-semibold text-indigo-300">RepoMind AI</th>
                  <th className="py-3.5 px-5 font-semibold text-slate-300">{cmp.competitorLabel}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {cmp.rows.map((row) => (
                  <tr key={row.criterion}>
                    <td className="py-4 px-5 font-semibold text-slate-900 align-top">{row.criterion}</td>
                    <td className="py-4 px-5 text-slate-700 align-top bg-indigo-50/30">{row.repomind}</td>
                    <td className="py-4 px-5 text-slate-600 align-top">{row.alternative}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2.5">
            <h2 className="text-lg font-bold text-slate-900">When {cmp.competitorLabel} Fits Best</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{cmp.whenAlternativeMakesSense}</p>
          </div>
          <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-6 space-y-2.5">
            <h2 className="text-lg font-bold text-indigo-950 flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-indigo-600" aria-hidden="true" />
              When RepoMind AI Fits Best
            </h2>
            <p className="text-sm text-indigo-950/90 leading-relaxed">{cmp.whenRepoMindWins}</p>
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6">
          <Link href={cmp.relatedSolutionHref} className="text-sm font-semibold text-indigo-600 hover:underline">
            {cmp.relatedSolutionLabel} →
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-2.5 rounded-xl text-sm"
          >
            Try RepoMind AI Free <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
