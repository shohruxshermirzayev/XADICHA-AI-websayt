import Link from "next/link";
import { LogoMark } from "./logo";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { site } from "@/lib/site";

export function Footer({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const p = (path: string) => `/${locale}${path}`;
  const groups = [
    {
      title: dict.footer.product,
      links: [
        { href: p("/features"), label: dict.nav.features },
        { href: p("/download"), label: dict.nav.download },
        { href: p("/requirements"), label: dict.nav.requirements },
        { href: p("/pricing"), label: dict.nav.pricing },
        { href: p("/releases"), label: dict.nav.releases },
      ],
    },
    {
      title: dict.footer.resources,
      links: [
        { href: p("/docs"), label: dict.nav.docs },
        { href: p("/docs/faq"), label: dict.home.faq.title },
        { href: p("/support"), label: dict.nav.support },
      ],
    },
    {
      title: dict.footer.project,
      links: [
        { href: site.desktopRepoUrl, label: dict.footer.sourceCode, external: true },
        { href: site.issuesUrl, label: dict.footer.issues, external: true },
      ],
    },
  ];

  return (
    <footer className="mt-24 border-t border-line">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <div className="flex items-center gap-2.5">
            <LogoMark />
            <span className="font-semibold">XADICHA AI</span>
          </div>
          <p className="mt-4 text-gradient text-lg font-medium">{dict.footer.tagline}</p>
          <p className="mt-3 max-w-xs text-sm text-muted">{dict.footer.honesty}</p>
        </div>
        {groups.map((g) => (
          <nav key={g.title} aria-label={g.title}>
            <h2 className="text-sm font-semibold text-fg">{g.title}</h2>
            <ul className="mt-4 space-y-2.5">
              {g.links.map((l) => (
                <li key={l.href}>
                  {"external" in l && l.external ? (
                    <a href={l.href} target="_blank" rel="noopener noreferrer" className="text-sm text-muted hover:text-fg">
                      {l.label}
                      <span className="sr-only"> {dict.a11y.external}</span>
                    </a>
                  ) : (
                    <Link href={l.href} className="text-sm text-muted hover:text-fg">
                      {l.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-6 text-xs text-muted sm:flex-row sm:justify-between sm:px-8">
          <p>
            © {new Date().getFullYear()} {site.author} · XADICHA AI
          </p>
          <p>{dict.footer.thesis}</p>
        </div>
      </div>
    </footer>
  );
}
