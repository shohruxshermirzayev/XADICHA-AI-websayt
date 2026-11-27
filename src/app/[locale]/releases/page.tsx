import type { Metadata } from "next";
import { resolveLocale } from "@/lib/i18n/params";
import { Card, Container, Notice, PageHeader, Pill } from "@/components/ui/primitives";
import { Markdown, splitSections } from "@/components/site/markdown";
import { getReleases } from "@/lib/releases";
import { categorizeHeading, downloadableAssets } from "@/lib/releases-core";
import { formatBytes, formatDate } from "@/lib/utils";

export const revalidate = 600;

export async function generateMetadata({ params }: PageProps<"/[locale]/releases">): Promise<Metadata> {
  const { dict } = await resolveLocale(params);
  return { title: dict.releases.title, description: dict.releases.lead };
}

export default async function ReleasesPage({ params }: PageProps<"/[locale]/releases">) {
  const { locale, dict } = await resolveLocale(params);
  const r = dict.releases;
  const result = await getReleases();

  return (
    <Container>
      <PageHeader title={r.title} lead={r.lead} />
      {result.status === "error" ? (
        <Notice tone="danger" role="alert">
          {dict.download.fetchError}
        </Notice>
      ) : null}
      {result.status === "empty" ? <Notice>{r.empty}</Notice> : null}

      <ol className="relative space-y-10 border-l border-line pl-8">
        {result.releases.map((rel) => {
          const sections = splitSections(rel.notes);
          const platforms = [...new Set(downloadableAssets(rel).map((a) => a.platform).filter((p) => p !== "unknown"))];
          return (
            <li key={rel.id} className="relative">
              <span aria-hidden className="absolute -left-[37px] top-2 size-3 rounded-full bg-accent ring-4 ring-bg" />
              <Card>
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="text-xl font-semibold">{rel.title}</h2>
                  <Pill>v{rel.version}</Pill>
                  {rel.prerelease ? <Pill className="border-warning/30 text-warning">{dict.download.prerelease}</Pill> : null}
                  <span className="text-sm text-muted">{formatDate(rel.publishedAt, locale)}</span>
                </div>
                {platforms.length ? (
                  <p className="mt-2 text-sm text-muted">
                    {r.platforms}: {platforms.join(", ")}
                  </p>
                ) : null}
                <div className="mt-5 space-y-5">
                  {sections.map((s, i) => (
                    <div key={i}>
                      {s.heading ? (
                        <h3 className="text-sm font-semibold uppercase tracking-wide text-accent-text">
                          {r.categories[categorizeHeading(s.heading)] === r.categories.other ? s.heading : r.categories[categorizeHeading(s.heading)]}
                        </h3>
                      ) : null}
                      <Markdown source={s.lines.join("\n")} className="mt-2" />
                    </div>
                  ))}
                </div>
                {rel.assets.length ? (
                  <details className="mt-6">
                    <summary className="cursor-pointer text-sm text-muted hover:text-fg">
                      {r.assets} ({rel.assets.length})
                    </summary>
                    <ul className="mt-3 space-y-1 text-sm">
                      {rel.assets.map((a) => (
                        <li key={a.id} className="flex justify-between gap-4">
                          <span className="truncate font-mono text-xs">{a.name}</span>
                          <span className="shrink-0 text-muted">{formatBytes(a.size)}</span>
                        </li>
                      ))}
                    </ul>
                  </details>
                ) : null}
                <a href={rel.htmlUrl} target="_blank" rel="noopener noreferrer" className="mt-5 inline-block text-sm text-accent-text hover:underline">
                  {r.viewOnGithub} <span className="sr-only">{dict.a11y.external}</span>
                </a>
              </Card>
            </li>
          );
        })}
      </ol>
    </Container>
  );
}
