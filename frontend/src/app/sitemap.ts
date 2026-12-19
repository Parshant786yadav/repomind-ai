import type { MetadataRoute } from "next";
import { BLOG_POSTS } from "@/lib/blogs";
import { COMPARISONS } from "@/lib/comparisons";
import { absoluteUrl } from "@/lib/seo";

const CORE_UPDATE_DATE = new Date("2026-12-19T00:00:00.000Z");
const LEGAL_UPDATE_DATE = new Date("2026-12-19T00:00:00.000Z");

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), lastModified: CORE_UPDATE_DATE, changeFrequency: "weekly", priority: 1.0 },
    { url: absoluteUrl("/github-commit-analyzer"), lastModified: CORE_UPDATE_DATE, changeFrequency: "weekly", priority: 0.95 },
    { url: absoluteUrl("/code-change-explainer"), lastModified: CORE_UPDATE_DATE, changeFrequency: "weekly", priority: 0.95 },
    { url: absoluteUrl("/developer-activity-reports"), lastModified: CORE_UPDATE_DATE, changeFrequency: "weekly", priority: 0.95 },
    { url: absoluteUrl("/repository-impact-analysis"), lastModified: CORE_UPDATE_DATE, changeFrequency: "weekly", priority: 0.95 },
    { url: absoluteUrl("/codebase-intelligence"), lastModified: CORE_UPDATE_DATE, changeFrequency: "weekly", priority: 0.95 },
    { url: absoluteUrl("/how-it-works"), lastModified: CORE_UPDATE_DATE, changeFrequency: "monthly", priority: 0.9 },
    { url: absoluteUrl("/how-to-use"), lastModified: CORE_UPDATE_DATE, changeFrequency: "monthly", priority: 0.9 },
    { url: absoluteUrl("/docs"), lastModified: CORE_UPDATE_DATE, changeFrequency: "monthly", priority: 0.9 },
    { url: absoluteUrl("/case-studies"), lastModified: CORE_UPDATE_DATE, changeFrequency: "monthly", priority: 0.85 },
    { url: absoluteUrl("/compare"), lastModified: CORE_UPDATE_DATE, changeFrequency: "monthly", priority: 0.85 },
    { url: absoluteUrl("/security"), lastModified: CORE_UPDATE_DATE, changeFrequency: "monthly", priority: 0.8 },
    { url: absoluteUrl("/blog"), lastModified: CORE_UPDATE_DATE, changeFrequency: "weekly", priority: 0.9 },
    { url: absoluteUrl("/about"), lastModified: CORE_UPDATE_DATE, changeFrequency: "monthly", priority: 0.7 },
    { url: absoluteUrl("/contact"), lastModified: CORE_UPDATE_DATE, changeFrequency: "monthly", priority: 0.7 },
    { url: absoluteUrl("/privacy"), lastModified: LEGAL_UPDATE_DATE, changeFrequency: "yearly", priority: 0.4 },
    { url: absoluteUrl("/terms"), lastModified: LEGAL_UPDATE_DATE, changeFrequency: "yearly", priority: 0.4 },
  ];

  const comparisonRoutes: MetadataRoute.Sitemap = COMPARISONS.map((cmp) => ({
    url: absoluteUrl(`/compare/${cmp.slug}`),
    lastModified: CORE_UPDATE_DATE,
    changeFrequency: "monthly",
    priority: 0.85,
  }));

  const blogRoutes: MetadataRoute.Sitemap = BLOG_POSTS.map((post) => ({
    url: absoluteUrl(`/blog/${post.slug}`),
    lastModified: new Date(post.updatedAt || post.publishedAt),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...comparisonRoutes, ...blogRoutes];
}
