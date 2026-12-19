import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { buildBreadcrumbJsonLd, type BreadcrumbItem } from "@/lib/seo";
import { JsonLd } from "./JsonLd";

export function Breadcrumbs({
  items,
  theme = "light",
}: {
  items: BreadcrumbItem[];
  theme?: "light" | "dark";
}) {
  const fullItems: BreadcrumbItem[] = [{ name: "Home", path: "/" }, ...items];
  const linkClass =
    theme === "dark"
      ? "text-slate-400 hover:text-white transition-colors"
      : "text-slate-500 hover:text-indigo-600 transition-colors";
  const currentClass =
    theme === "dark" ? "text-slate-200 font-medium" : "text-slate-900 font-medium";
  const sepClass = theme === "dark" ? "text-slate-600" : "text-slate-400";

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(fullItems)} />
      <nav aria-label="Breadcrumb" className="text-xs">
        <ol className="flex flex-wrap items-center gap-1.5">
          {fullItems.map((item, idx) => {
            const isLast = idx === fullItems.length - 1;
            return (
              <li key={item.path} className="inline-flex items-center gap-1.5">
                {idx > 0 && <ChevronRight className={`h-3.5 w-3.5 ${sepClass}`} aria-hidden="true" />}
                {isLast ? (
                  <span aria-current="page" className={currentClass}>
                    {item.name}
                  </span>
                ) : (
                  <Link href={item.path} className={linkClass}>
                    {item.name}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
