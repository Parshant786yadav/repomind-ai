import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Lock, ShieldCheck, Sparkles, Users } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "About RepoMind AI: Mission & Engineering Principles",
  description:
    "Learn why we built RepoMind AI to bridge the communication gap between software engineers and non-technical CEOs, founders, and project managers.",
  path: "/about",
  keywords: [
    "about RepoMind AI",
    "GitHub repository intelligence",
    "engineering communication for founders",
  ],
});

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <PublicHeader />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 py-10 sm:py-14 space-y-12">
        <Breadcrumbs items={[{ name: "About", path: "/about" }]} />

        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 bg-indigo-100 text-indigo-700 text-xs font-semibold px-3 py-1 rounded-full">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            About RepoMind AI
          </div>
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-slate-900">
            Making software engineering transparent for every leader.
          </h1>
          <p className="text-base md:text-lg text-slate-600 leading-relaxed">
            Software runs modern businesses, yet non-technical founders, CEOs, and project managers often have limited visibility into what is actually being built day-to-day, without interrupting developers for status updates.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
            <Users className="h-6 w-6 text-indigo-600" aria-hidden="true" />
            <h2 className="font-bold text-slate-900">Built for Non-Technical Leaders</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              No Git jargon, no raw diffs required. Every update is translated into plain-English business outcomes, features shipped, and issues fixed.
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
            <ShieldCheck className="h-6 w-6 text-emerald-600" aria-hidden="true" />
            <h2 className="font-bold text-slate-900">Evidence-First AI</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              We verify every claim. AI explanations are grounded using Tree-sitter AST parsing and Qdrant vector RAG, with verifiable commit, file, and line citations checked in Langfuse.
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
            <Lock className="h-6 w-6 text-sky-600" aria-hidden="true" />
            <h2 className="font-bold text-slate-900">Enterprise Multi-Tenant Security</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Scoped GitHub App installations, Fernet-encrypted OAuth tokens, and strict organization-level isolation across PostgreSQL and Qdrant.
            </p>
          </div>
        </div>

        <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4">
          <h2 className="text-2xl font-bold text-slate-900">Our Engineering Commitments</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-slate-600 leading-relaxed">
            <div className="space-y-1.5">
              <h3 className="font-semibold text-slate-900">Zero Surveillance Tracking</h3>
              <p>
                We never install desktop agents, record screens, or count keystrokes. Developer insights are generated strictly from verified GitHub commit metadata and delivered capabilities.
              </p>
            </div>
            <div className="space-y-1.5">
              <h3 className="font-semibold text-slate-900">Transparent Technical Architecture</h3>
              <p>
                Every core workflow, from AST parsing and Qdrant `organization_id` filtering to Langfuse grounding checks, is openly documented in our{" "}
                <Link href="/docs" className="text-indigo-600 hover:underline font-medium">
                  Documentation
                </Link>{" "}
                and{" "}
                <Link href="/security" className="text-indigo-600 hover:underline font-medium">
                  Security overview
                </Link>
                .
              </p>
            </div>
          </div>
        </section>

        <div className="bg-slate-950 text-white rounded-2xl p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-bold">Want to see RepoMind AI on your repositories?</h2>
            <p className="text-sm text-slate-300 mt-1">
              Connect a public or private GitHub repository in minutes.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-6 py-3 rounded-xl"
            >
              Get Started Free
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 border border-slate-700 hover:border-slate-500 text-slate-200 font-medium px-5 py-3 rounded-xl"
            >
              Contact Team
            </Link>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
