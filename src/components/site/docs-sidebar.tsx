import Link from "next/link";
import { docs } from "@/lib/content/docs";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { cn } from "@/lib/utils";

export function DocsSidebar({ locale, dict, current }: { locale: Locale; dict: Dictionary; current?: string }) {
  const groups = (["start", "setup", "use", "help"] as const).map((g) => ({ g, items: docs.filter((d) => d.group === g) }));
  return (
    <nav aria-label={dict.docs.title} className="text-sm">
      {groups.map(({ g, items }) => (
        <div key={g} className="mb-7">
          <h2 className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-muted">{dict.docs.groups[g]}</h2>
          <ul className="space-y-0.5">
            {items.map((d) => (
              <li key={d.slug}>
                <Link
                  href={`/${locale}/docs/${d.slug}`}
                  aria-current={current === d.slug ? "page" : undefined}
                  className={cn(
                    "block rounded-lg px-3 py-2",
                    current === d.slug ? "bg-accent/15 text-fg" : "text-muted hover:bg-white/5 hover:text-fg",
                  )}
                >
                  {d.title[locale]}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
