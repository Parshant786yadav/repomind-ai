import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import { LoginClient } from "@/components/LoginClient";

export const metadata: Metadata = buildPageMetadata({
  title: "Sign In or Create Workspace",
  description: "Sign in to your RepoMind AI workspace with GitHub OAuth or work email.",
  path: "/login",
  noIndex: true,
});

export default function LoginPage() {
  return <LoginClient />;
}
