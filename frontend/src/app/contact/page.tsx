import type { Metadata } from "next";
import Link from "next/link";
import { Mail, MessageSquare, ShieldCheck } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ContactForm } from "@/components/ContactForm";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact & Enterprise Support",
  description:
    "Contact the RepoMind AI team for GitHub organization onboarding, self-hosted AWS ECS Fargate deployments, security reviews, and product demos.",
  path: "/contact",
  keywords: [
    "contact RepoMind AI",
    "GitHub AI enterprise support",
    "AWS ECS RepoMind deployment",
  ],
});

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <PublicHeader />

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 py-10 sm:py-14 space-y-10">
        <Breadcrumbs items={[{ name: "Contact", path: "/contact" }]} />

        <div className="text-center max-w-2xl mx-auto space-y-3">
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-slate-900">
            Contact &amp; Enterprise Support
          </h1>
          <p className="text-slate-600 text-base">
            Have questions about connecting private GitHub organizations, AWS self-hosting, or security reviews? Reach out anytime.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-4">
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
              <Mail className="h-5 w-5 text-indigo-600" aria-hidden="true" />
              <h2 className="font-semibold text-sm text-slate-900">Email Support</h2>
              <p className="text-xs text-slate-500">
                <a href="mailto:support@repomind.ai" className="text-indigo-600 hover:underline">
                  support@repomind.ai
                </a>
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
              <MessageSquare className="h-5 w-5 text-emerald-600" aria-hidden="true" />
              <h2 className="font-semibold text-sm text-slate-900">Guided Walkthroughs</h2>
              <p className="text-xs text-slate-500">
                Request a live walkthrough for your leadership team or review our{" "}
                <Link href="/how-to-use" className="text-indigo-600 hover:underline">
                  5-step setup guide
                </Link>
                .
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
              <ShieldCheck className="h-5 w-5 text-sky-600" aria-hidden="true" />
              <h2 className="font-semibold text-sm text-slate-900">Security &amp; Architecture</h2>
              <p className="text-xs text-slate-500">
                Read our{" "}
                <Link href="/security" className="text-indigo-600 hover:underline">
                  Security Model
                </Link>{" "}
                and{" "}
                <Link href="/docs" className="text-indigo-600 hover:underline">
                  Technical Docs
                </Link>
                .
              </p>
            </div>
          </div>

          <div className="md:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-sm">
            <ContactForm />
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
