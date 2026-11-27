import type { Metadata } from "next";
import Link from "next/link";
import { resolveLocale } from "@/lib/i18n/params";
import { Container, PageHeader } from "@/components/ui/primitives";
import { DocsSearch } from "@/components/site/docs-search";
import { docs } from "@/lib/content/docs";

export async function generateMetadata({ params }: PageProps<"/[locale]/docs">): Promise<Metadata> {
  const { dict } = await resolveLocale(params);
  return { title: dict.docs.title, description: dict.docs.lead };
}

export default async function DocsIndex({ params }: PageProps<"/[locale]/docs">) {
  const { locale, dict } = await resolveLocale(params);
  const groups = (["start", "setup", "use", "help"] as const).map((g) => ({ g, items: docs.filter((d) => d.group === g) }));
  return (
    <Container>
      <PageHeader title={dict.docs.title} lead={dict.docs.lead} />
      <div className="max-w-2xl">
        <DocsSearch locale={locale} docs={docs} labels={{ search: dict.docs.search, placeholder: dict.docs.searchPlaceholder, noResults: dict.docs.noResults }} />
      </div>
      <div className="mt-14 space-y-12">
        {groups.map(({ g, items }) => (
          <section key={g} aria-labelledby={`g-${g}`}>
            <h2 id={`g-${g}`} className="text-xl font-semibold">{dict.docs.groups[g]}</h2>
            <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((d) => (
                <li key={d.slug}>
                  <Link href={`/${locale}/docs/${d.slug}`} className="glass block h-full rounded-2xl p-5 transition-colors hover:border-line-strong">
                    <span className="font-semibold">{d.title[locale]}</span>
                    <span className="mt-2 block text-sm text-muted">{d.summary[locale]}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </Container>
  );
}
