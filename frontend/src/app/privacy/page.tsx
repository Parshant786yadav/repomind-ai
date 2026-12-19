import type { Metadata } from "next";
import Link from "next/link";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy Policy",
  description:
    "How Repostory protects your GitHub repositories, encrypts OAuth tokens, isolates multi-tenant data, and supports access revocation.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <PublicHeader />
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 sm:px-6 py-10 sm:py-14 space-y-8">
        <Breadcrumbs items={[{ name: "Privacy Policy", path: "/privacy" }]} />

        <header className="space-y-2 border-b border-slate-200 pb-6">
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900">Privacy Policy</h1>
          <p className="text-xs text-slate-500">Last updated: December 19, 2026</p>
        </header>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900">1. Repository Access &amp; Scoped Permissions</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Repostory accesses only the public or private GitHub repositories you explicitly authorize through the Repostory GitHub App installation. Short-lived 1-hour installation tokens are minted using RS256 App keys, and OAuth tokens are encrypted at rest using Fernet (`ENCRYPTION_KEY`).
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900">2. Multi-Tenant Data Isolation</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Every database record and vector embedding, including commits, AST code chunks, developer metadata, AI summaries, chat history, and reports, is strictly scoped to your `organization_id`. Vector searches in Qdrant enforce mandatory organization filters so tenant code context never mixes across workspaces.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900">3. Data Usage &amp; Revocation</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            We never sell your source code, repository embeddings, or commit metadata. You may pause historical imports, disconnect individual repositories inside your dashboard, or revoke the Repostory GitHub App directly from your GitHub account or organization settings at any time.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900">4. Security Questions &amp; Contact</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Review our{" "}
            <Link href="/security" className="text-indigo-600 hover:underline font-medium">
              Security &amp; Multi-Tenancy Architecture
            </Link>{" "}
            or email privacy questions to{" "}
            <a href="mailto:support@repostory.ai" className="text-indigo-600 hover:underline font-medium">
              support@repostory.ai
            </a>
            .
          </p>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
