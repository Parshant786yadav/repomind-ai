import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Bug,
  FileCode2,
  FileText,
  PlusCircle,
  Sparkles,
  Wrench,
} from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import {
  buildFaqJsonLd,
  buildPageMetadata,
  buildSoftwareApplicationJsonLd,
  SITE_URL,
} from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "AI Code Change Explanation: Translate Git Diffs to Business English",
  description:
    "Turn cryptic GitHub code diffs into clear business-English explanations. See what changed, why it matters, bugs fixed, and line-level evidence without reading code.",
  path: "/code-change-explainer",
  keywords: [
    "AI code change explanation",
    "explain GitHub commits",
    "code diff to plain English",
    "non-technical code explainer",
    "GitHub diff summarizer",
  ],
  image: "/images/repomind-commit-analysis.png",
  imageAlt: "RepoMind AI code change explanation breaking down capabilities, improvements, and bug fixes",
});

const FAQS = [
  {
    question: "How is AI code change explanation different from summarizing a commit message?",
    answer:
      "Commit messages are often vague or outdated. RepoMind AI reads up to 12,000 characters of actual file diff patches alongside related AST symbols retrieved from Qdrant so the explanation reflects what the code actually does.",
  },
  {
    question: "Can non-technical managers verify the explanation without reading source code?",
    answer:
      "Yes. Technical file paths, line spans (such as L38–L84), and commit SHAs stay hidden under an optional 'View Technical Evidence & Files' toggle so managers see clean outcomes first while engineers can inspect exact lines anytime.",
  },
];

export default function CodeChangeExplainerPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <JsonLd
        data={buildSoftwareApplicationJsonLd({
          name: "RepoMind AI Code Change Explainer",
          url: `${SITE_URL}/code-change-explainer`,
          description:
            "AI code change explanation engine that converts Git diffs and AST repository context into plain-English business summaries.",
        })}
      />
      <JsonLd data={buildFaqJsonLd(FAQS)} />
      <PublicHeader />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-10 sm:py-14 space-y-12">
        <Breadcrumbs items={[{ name: "Code Change Explainer", path: "/code-change-explainer" }]} />

        <section className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 bg-indigo-100 text-indigo-700 text-xs font-semibold px-3 py-1 rounded-full">
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            Plain-English Diff Translation
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-tight">
            AI Code Change Explanation for Founders &amp; Product Leaders
          </h1>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
            A single code push can touch half a dozen files across backend APIs, database schemas, and UI components. RepoMind AI translates those diffs into four business-readable sections, keeping Git jargon out of executive reporting while preserving clickable line-level proof.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-3 rounded-xl transition-colors"
            >
              Try Code Change Explainer
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/github-commit-analyzer"
              className="inline-flex items-center gap-2 border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 font-medium px-5 py-3 rounded-xl transition-colors"
            >
              Explore Commit Analyzer
            </Link>
          </div>
        </section>

        {/* Side-by-side Code Diff vs Plain English Walkthrough */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold text-slate-900">Side-by-Side: Raw Code Diff vs. Business Translation</h2>
            <p className="text-sm text-slate-600">
              How RepoMind AI turns a Python/FastAPI tenant dependency diff into clear language for stakeholders.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-slate-950 text-slate-200 rounded-xl p-5 font-mono text-xs overflow-x-auto space-y-2">
              <div className="text-slate-400 text-[11px] font-sans font-semibold uppercase">
                Input: Git Diff Excerpt (backend/app/api/deps.py)
              </div>
              <pre className="leading-relaxed whitespace-pre-wrap">{`@@ -42,8 +42,14 @@ async def get_current_org(...)
-  membership = await db.get(OrgMembership, org_id)
+  membership = await db.scalar(
+    select(OrgMembership).where(
+      OrgMembership.organization_id == org_id,
+      OrgMembership.user_id == current_user.id,
+    )
+  )
+  if not membership:
+    raise HTTPException(status_code=403)`}</pre>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                Output: Structured Plain-English Explanation
              </div>
              <div>
                <div className="text-[11px] font-semibold uppercase text-slate-400">What Was Done</div>
                <p className="text-sm font-semibold text-slate-900 mt-0.5">
                  Tightened workspace permission verification so API requests confirm both the organization ID and the signed-in user&apos;s membership before returning data.
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-lg p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1">
                  <Sparkles className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
                  Why It Matters (Business Impact)
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Strengthens multi-tenant customer data isolation and blocks unauthorized cross-organization access with a clear 403 error.
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs font-mono bg-indigo-50 text-indigo-800 px-3 py-2 rounded-lg">
                <FileCode2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                Evidence: backend/app/api/deps.py (L42–L56)
              </div>
            </div>
          </div>
        </section>

        {/* Four Structured Breakdown Categories */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2.5">
            <PlusCircle className="h-6 w-6 text-emerald-600" aria-hidden="true" />
            <h2 className="text-lg font-bold text-slate-900">New Capabilities</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Highlights customer-facing features, new API endpoints, and workflow additions introduced by the commit without technical jargon.
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2.5">
            <Wrench className="h-6 w-6 text-blue-600" aria-hidden="true" />
            <h2 className="text-lg font-bold text-slate-900">Improvements &amp; Refactors</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Distinguishes performance speedups, security hardening, and cleanup refactors from brand-new feature work so roadmaps stay accurate.
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2.5">
            <Bug className="h-6 w-6 text-purple-600" aria-hidden="true" />
            <h2 className="text-lg font-bold text-slate-900">Issues &amp; Bugs Fixed</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Clearly calls out resolved defects and edge cases so product managers and support teams know when customer-reported issues are patched.
            </p>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-slate-900">Frequently Asked Questions</h2>
          <div className="space-y-3">
            {FAQS.map((faq) => (
              <details key={faq.question} className="bg-white border border-slate-200 rounded-xl p-5">
                <summary className="cursor-pointer font-semibold text-slate-900 text-sm sm:text-base">
                  {faq.question}
                </summary>
                <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="border-t border-slate-200 pt-8 flex flex-wrap items-center justify-between gap-4 text-sm">
          <div className="flex flex-wrap gap-5">
            <Link href="/developer-activity-reports" className="text-indigo-600 font-medium hover:underline">
              Explore Developer Activity Reports →
            </Link>
            <Link href="/repository-impact-analysis" className="text-slate-600 hover:text-slate-900">
              Code Impact &amp; Risk Analysis
            </Link>
            <Link href="/compare/repomind-vs-commit-summarizers" className="text-slate-600 hover:text-slate-900">
              Compare vs. Basic Diff Summarizers
            </Link>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
