import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Scale } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { COMPARISONS } from "@/lib/comparisons";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Compare RepoMind AI: vs. Raw GitHub, Diff Summarizers & Analytics",
  description:
    "Objective comparisons showing how RepoMind AI differs from reading raw GitHub PRs, shallow diff wrappers, and traditional developer analytics tools.",
  path: "/compare",
  keywords: [
    "RepoMind AI comparison",
    "GitHub repository analyzer comparison",
    "AI commit summarizer vs AST RAG",
  ],
});

export default function CompareIndexPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <PublicHeader />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 py-10 sm:py-14 space-y-10">
        <Breadcrumbs items={[{ name: "Compare", path: "/compare" }]} />

        <header className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 bg-indigo-100 text-indigo-700 text-xs font-semibold px-3 py-1 rounded-full">
            <Scale className="h-3.5 w-3.5" aria-hidden="true" />
            Platform Comparisons
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-900">
            How RepoMind AI Compares
          </h1>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
            Clear, balanced evaluations explaining when RepoMind AI is the right fit versus developer PR workflows, shallow commit wrappers, and traditional metrics tools.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {COMPARISONS.map((cmp) => (
            <article
              key={cmp.slug}
              className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">
                  vs. {cmp.competitorLabel}
                </span>
                <h2 className="text-xl font-bold text-slate-900 leading-snug">{cmp.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{cmp.intro}</p>
              </div>
              <Link
                href={`/compare/${cmp.slug}`}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:underline"
              >
                Read comparison <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
