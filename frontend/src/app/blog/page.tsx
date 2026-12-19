import type { Metadata } from "next";
import { BlogArchiveView } from "@/components/BlogArchiveView";
import { JsonLd } from "@/components/JsonLd";
import { absoluteUrl, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "GitHub AI & Engineering Intelligence Blog",
  description:
    "Guides, tutorials, and architecture deep-dives on AI GitHub commit analysis, plain-English code change explanations, AST + RAG, and engineering visibility.",
  path: "/blog",
  keywords: [
    "GitHub AI blog",
    "GitHub repository analyzer guides",
    "AI commit summary tutorials",
    "engineering visibility",
  ],
});

export default function BlogIndexPage() {
  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "RepoMind AI Blog",
    url: absoluteUrl("/blog"),
    description:
      "Guides and technical insights on GitHub repository analysis, AI code change explanations, and developer activity reporting.",
  };

  return (
    <>
      <JsonLd data={collectionJsonLd} />
      <BlogArchiveView page={1} />
    </>
  );
}
