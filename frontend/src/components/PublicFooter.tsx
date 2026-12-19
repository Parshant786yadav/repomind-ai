import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export function PublicFooter() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950 text-slate-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 text-sm">
        <div className="space-y-3 lg:col-span-1">
          <Link href="/" className="flex items-center gap-2 text-white font-semibold text-base">
            <div className="h-7 w-7 rounded-lg bg-indigo-600 flex items-center justify-center">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </div>
            <span>Repostory</span>
          </Link>
          <p className="text-xs leading-relaxed text-slate-400">
            AI GitHub commit analyzer and repository intelligence platform translating commits, code diffs, and engineering progress into plain-English business summaries.
          </p>
        </div>

        <div>
          <p className="text-white font-semibold mb-3 text-xs uppercase tracking-wider">Solutions</p>
          <ul className="space-y-2 text-xs">
            <li><Link href="/github-commit-analyzer" className="hover:text-white">GitHub Commit Analyzer</Link></li>
            <li><Link href="/code-change-explainer" className="hover:text-white">AI Code Change Explainer</Link></li>
            <li><Link href="/developer-activity-reports" className="hover:text-white">Developer Activity Reports</Link></li>
            <li><Link href="/repository-impact-analysis" className="hover:text-white">Code Impact Analysis</Link></li>
            <li><Link href="/codebase-intelligence" className="hover:text-white">AI Codebase Intelligence</Link></li>
          </ul>
        </div>

        <div>
          <p className="text-white font-semibold mb-3 text-xs uppercase tracking-wider">Product &amp; Docs</p>
          <ul className="space-y-2 text-xs">
            <li><Link href="/how-it-works" className="hover:text-white">How It Works</Link></li>
            <li><Link href="/how-to-use" className="hover:text-white">Step-by-Step Guide</Link></li>
            <li><Link href="/docs" className="hover:text-white">Technical Documentation</Link></li>
            <li><Link href="/case-studies" className="hover:text-white">Case Studies &amp; Benchmarks</Link></li>
            <li><Link href="/login" className="hover:text-white">Launch Dashboard</Link></li>
          </ul>
        </div>

        <div>
          <p className="text-white font-semibold mb-3 text-xs uppercase tracking-wider">Resources</p>
          <ul className="space-y-2 text-xs">
            <li><Link href="/blog" className="hover:text-white">Engineering &amp; AI Blog</Link></li>
            <li><Link href="/compare" className="hover:text-white">Platform Comparisons</Link></li>
            <li><Link href="/compare/repostory-vs-raw-github" className="hover:text-white">Repostory vs. Raw GitHub</Link></li>
            <li><Link href="/compare/repostory-vs-commit-summarizers" className="hover:text-white">Repostory vs. Diff Summarizers</Link></li>
            <li><Link href="/compare/repostory-vs-developer-analytics" className="hover:text-white">Repostory vs. Vanity Trackers</Link></li>
          </ul>
        </div>

        <div>
          <p className="text-white font-semibold mb-3 text-xs uppercase tracking-wider">Company &amp; Trust</p>
          <ul className="space-y-2 text-xs">
            <li><Link href="/about" className="hover:text-white">About Repostory</Link></li>
            <li><Link href="/security" className="hover:text-white">Security &amp; Multi-Tenancy</Link></li>
            <li><Link href="/privacy" className="hover:text-white">Privacy Policy</Link></li>
            <li><Link href="/terms" className="hover:text-white">Terms of Service</Link></li>
            <li><Link href="/contact" className="hover:text-white">Contact &amp; Support</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-900 py-5 px-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} Repostory. All rights reserved.
      </div>
    </footer>
  );
}
