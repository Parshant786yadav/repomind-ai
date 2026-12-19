import type { Metadata } from "next";
import { DashboardAuthShell } from "@/components/DashboardAuthShell";

export const metadata: Metadata = {
  title: {
    default: "Workspace Dashboard",
    template: "%s | Workspace | RepoMind AI",
  },
  description: "Private organization workspace for RepoMind AI GitHub repository intelligence.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <DashboardAuthShell>{children}</DashboardAuthShell>;
}
