import type { Metadata } from "next";
import Link from "next/link";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Terms of Service",
  description:
    "Terms of Service governing access to and use of the RepoMind AI GitHub repository intelligence platform.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <PublicHeader />
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 sm:px-6 py-10 sm:py-14 space-y-8">
        <Breadcrumbs items={[{ name: "Terms of Service", path: "/terms" }]} />

        <header className="space-y-2 border-b border-slate-200 pb-6">
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900">Terms of Service</h1>
          <p className="text-xs text-slate-500">Last updated: December 19, 2026</p>
        </header>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900">1. Workspace Authorization</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            By using RepoMind AI, you confirm that you have the necessary authority from your organization or repository owner to install the RepoMind GitHub App and connect selected repositories to your workspace.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900">2. Informational AI Outputs</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            RepoMind AI generates plain-English commit explanations, risk assessments, activity summaries, and conversational Q&amp;A backed by file and line evidence citations for project visibility. Engineering teams remain responsible for code review, QA verification, and production deployment decisions.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900">3. Acceptable Use &amp; Support</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            You agree not to attempt cross-tenant access, abuse webhook endpoints, or connect unauthorized repositories. For account or legal inquiries, contact{" "}
            <Link href="/contact" className="text-indigo-600 hover:underline font-medium">
              RepoMind AI Support
            </Link>{" "}
            or review our{" "}
            <Link href="/privacy" className="text-indigo-600 hover:underline font-medium">
              Privacy Policy
            </Link>
            .
          </p>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
