import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Database,
  Lock,
  ShieldAlert,
  ShieldCheck,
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
  title: "Code Impact Analysis: AI Commit Risk Scoring & Dependency Checks",
  description:
    "Detect high-risk GitHub code changes early with RepoMind AI. Assess impact across dependencies with Tree-sitter AST, Qdrant RAG, and 4-tier release risk alerts.",
  path: "/repository-impact-analysis",
  keywords: [
    "code impact analysis",
    "GitHub code impact analysis",
    "commit risk analysis",
    "release risk scoring AI",
    "high risk commit alerts",
  ],
});

const RISK_TIERS = [
  {
    level: "Low Risk",
    style: "bg-emerald-950/60 border-emerald-700/50 text-emerald-300",
    examples: "Copy tweaks, UI styling updates, documentation additions, isolated unit test expansion.",
    action: "Standard automated CI verification.",
  },
  {
    level: "Medium Risk",
    style: "bg-amber-950/60 border-amber-700/50 text-amber-300",
    examples: "New feature logic, non-breaking API fields, background job tuning, query optimizations.",
    action: "Include in regular sprint QA checklist.",
  },
  {
    level: "High Risk",
    style: "bg-orange-950/60 border-orange-700/50 text-orange-300",
    examples: "Auth middleware, tenant scoping, Stripe/payment webhooks, database schema migrations.",
    action: "Surface in High-Risk Alerts modal and run targeted staging tests.",
  },
  {
    level: "Critical Risk",
    style: "bg-rose-950/60 border-rose-700/50 text-rose-300",
    examples: "Token encryption changes, permission bypass fixes, destructive data migrations, security hotfixes.",
    action: "Immediate leadership visibility and pre-deploy verification.",
  },
];

const FAQS = [
  {
    question: "How does RepoMind AI know if a small commit impacts critical systems?",
    answer:
      "RepoMind AI parses import dependencies and AST symbols with Tree-sitter and retrieves related callers from Qdrant before scoring impact. Modifying a shared auth helper or payment validator automatically carries surrounding dependency context.",
  },
  {
    question: "How are AI hallucinations prevented in risk and impact reports?",
    answer:
      "The LangGraph evaluate_grounding node cross-checks generated file_path citations against actual files touched in the commit and retrieved RAG snippets, logging grounding quality scores to Langfuse.",
  },
];

export default function RepositoryImpactAnalysisPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">
      <JsonLd
        data={buildSoftwareApplicationJsonLd({
          name: "RepoMind AI Repository Impact Analysis",
          url: `${SITE_URL}/repository-impact-analysis`,
          description:
            "AI code impact analysis and 4-tier commit risk scoring powered by Tree-sitter AST dependencies, Qdrant RAG, and Langfuse verification.",
        })}
      />
      <JsonLd data={buildFaqJsonLd(FAQS)} />
      <PublicHeader />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-10 sm:py-14 space-y-14">
        <Breadcrumbs items={[{ name: "Code Impact Analysis", path: "/repository-impact-analysis" }]} theme="dark" />

        <section className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 bg-amber-950/70 border border-amber-700/60 text-amber-300 text-xs font-medium px-3 py-1.5 rounded-full">
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            Release Safety &amp; Dependency Awareness
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight">
            GitHub Code Impact Analysis &amp; Release Risk Alerts
          </h1>
          <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
            Not every push carries equal risk. Changing a button color is routine; changing payment webhook verification or multi-tenant permissions can break production. RepoMind AI scores every commit across four risk tiers and explains business impact before release.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-6 py-3 rounded-xl transition-colors"
            >
              Inspect Risk Alerts Free
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/codebase-intelligence"
              className="inline-flex items-center gap-2 border border-slate-700 hover:border-slate-500 text-slate-200 font-medium px-5 py-3 rounded-xl transition-colors"
            >
              Explore AST + RAG Engine
            </Link>
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-white">4-Tier Commit Risk Classification</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {RISK_TIERS.map((tier) => (
              <div key={tier.level} className={`border rounded-2xl p-6 space-y-2.5 ${tier.style}`}>
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-white">{tier.level}</h3>
                  <ShieldAlert className="h-5 w-5" aria-hidden="true" />
                </div>
                <p className="text-sm text-slate-200 leading-relaxed">
                  <strong>Typical changes:</strong> {tier.examples}
                </p>
                <p className="text-xs text-slate-300">
                  <strong>Recommended workflow:</strong> {tier.action}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-2.5">
            <Database className="h-6 w-6 text-indigo-400" aria-hidden="true" />
            <h2 className="font-semibold text-white">Cross-File Context via RAG</h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              Retrieves up to 6 related AST symbols from Qdrant so impact scoring sees shared functions and import dependencies across the repository.
            </p>
          </div>
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-2.5">
            <Lock className="h-6 w-6 text-emerald-400" aria-hidden="true" />
            <h2 className="font-semibold text-white">Filterable Risk Triage</h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              Managers can click the High-Risk Alerts KPI card in Executive Overview or filter Commit Insights directly by `high` and `critical` severity.
            </p>
          </div>
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-2.5">
            <ShieldCheck className="h-6 w-6 text-sky-400" aria-hidden="true" />
            <h2 className="font-semibold text-white">Langfuse Grounding Audits</h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              Automated evaluation checks verify cited files exist in the actual diff or RAG payload, logging token cost and grounding quality to Langfuse.
            </p>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-white">Frequently Asked Questions</h2>
          <div className="space-y-3">
            {FAQS.map((faq) => (
              <details key={faq.question} className="bg-slate-900/70 border border-slate-800 rounded-xl p-5">
                <summary className="cursor-pointer font-semibold text-white text-sm sm:text-base">
                  {faq.question}
                </summary>
                <p className="mt-2.5 text-sm text-slate-300 leading-relaxed">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
