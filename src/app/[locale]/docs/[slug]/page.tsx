import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { resolveLocale } from "@/lib/i18n/params";
import { Container } from "@/components/ui/primitives";
import { DocsSidebar } from "@/components/site/docs-sidebar";
import { DocBlocks } from "@/components/site/doc-blocks";
import { docs, getDoc } from "@/lib/content/docs";
import { locales } from "@/lib/i18n/config";

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((locale) => docs.map((d) => ({ locale, slug: d.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/docs/[slug]">): Promise<Metadata> {
  const { locale } = await resolveLocale(params);
  const { slug } = await params;
  const doc = getDoc(slug);
  if (!doc) return {};
  return { title: doc.title[locale], description: doc.summary[locale] };
}

export default async function DocPage({ params }: PageProps<"/[locale]/docs/[slug]">) {
  const { locale, dict } = await resolveLocale(params);
  const { slug } = await params;
  const doc = getDoc(slug);
  if (!doc) notFound();
  const related = doc.related.map(getDoc).filter((d): d is NonNullable<typeof d> => !!d);

  return (
    <Container className="grid gap-10 py-12 lg:grid-cols-[220px_minmax(0,1fr)_200px]">
      <aside className="lg:sticky lg:top-24 lg:h-[calc(100dvh-7rem)] lg:overflow-y-auto">
        <details className="lg:hidden">
          <summary className="cursor-pointer rounded-xl border border-line px-4 py-3 text-sm">{dict.docs.title}</summary>
          <div className="mt-3">
            <DocsSidebar locale={locale} dict={dict} current={slug} />
          </div>
        </details>
        <div className="hidden lg:block">
          <DocsSidebar locale={locale} dict={dict} current={slug} />
        </div>
      </aside>

      <article className="min-w-0">
        <nav aria-label="Breadcrumb" className="text-sm text-muted">
          <Link href={`/${locale}/docs`} className="hover:text-fg">{dict.docs.title}</Link>
          <span aria-hidden> / </span>
          <span>{dict.docs.groups[doc.group]}</span>
        </nav>
        <h1 className="mt-4 text-4xl font-semibold">{doc.title[locale]}</h1>
        <p className="mt-4 text-lg text-muted">{doc.summary[locale]}</p>
        <div className="mt-10 space-y-12">
          {doc.sections.map((s) => (
            <section key={s.id} aria-labelledby={s.id}>
              <h2 id={s.id} className="scroll-mt-24 text-2xl font-semibold">{s.heading[locale]}</h2>
              <div className="mt-4">
                <DocBlocks blocks={s.blocks[locale]} copy={dict.download.copy} copied={dict.download.copied} />
              </div>
            </section>
          ))}
        </div>
        {related.length ? (
          <section aria-labelledby="related" className="mt-16 border-t border-line pt-8">
            <h2 id="related" className="text-lg font-semibold">{dict.docs.related}</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {related.map((r) => (
                <li key={r.slug}>
                  <Link href={`/${locale}/docs/${r.slug}`} className="glass block rounded-xl p-4 hover:border-line-strong">
                    <span className="font-medium">{r.title[locale]}</span>
                    <span className="mt-1 block text-sm text-muted">{r.summary[locale]}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        <p className="mt-10 text-xs text-muted">{dict.docs.edit}</p>
      </article>

      <aside className="hidden lg:block">
        <nav aria-labelledby="toc" className="sticky top-24 text-sm">
          <h2 id="toc" className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">{dict.docs.onThisPage}</h2>
          <ul className="space-y-2">
            {doc.sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="text-muted hover:text-fg">{s.heading[locale]}</a>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </Container>
  );
}
