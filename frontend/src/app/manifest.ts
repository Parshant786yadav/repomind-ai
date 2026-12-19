import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "RepoMind AI: GitHub Repository Intelligence",
    short_name: "RepoMind AI",
    description:
      "AI-powered GitHub commit analyzer and repository intelligence platform translating commits and diffs into plain-English business summaries.",
    start_url: "/",
    display: "standalone",
    background_color: "#020617",
    theme_color: "#4f46e5",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/apple-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
