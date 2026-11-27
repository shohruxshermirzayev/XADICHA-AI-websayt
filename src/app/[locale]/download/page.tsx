import type { Metadata } from "next";
import Link from "next/link";
import { Download, ShieldCheck } from "lucide-react";
import { resolveLocale } from "@/lib/i18n/params";
import { Card, Container, Notice, PageHeader, Pill } from "@/components/ui/primitives";
import { buttonClass } from "@/components/ui/button";
import { CodeBlock } from "@/components/site/code-block";
import { CopyButton } from "@/components/site/copy-button";
import { Markdown } from "@/components/site/markdown";
import { AppleIcon, WindowsIcon } from "@/components/site/platform-icons";
import { getReleases } from "@/lib/releases";
import { pickAsset, type ReleaseAsset } from "@/lib/releases-core";
import { formatBytes, formatDate } from "@/lib/utils";
import { site } from "@/lib/site";

export const revalidate = 600;

export async function generateMetadata({ params }: PageProps<"/[locale]/download">): Promise<Metadata> {
  const { dict } = await resolveLocale(params);
  return { title: dict.download.title, description: dict.download.lead };
}

const SOURCE_STEPS = `git clone ${"https://github.com/shohruxshermirzayev/XADICHA-AI.git"}
cd XADICHA-AI/backend
python3.12 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt && cp .env.example .env
python -m xadicha serve        # 1-oyna / tab 1
cd .. && npm install && npm run dev   # 2-oyna / tab 2 → http://localhost:3000`;

export default async function DownloadPage({ params }: PageProps<"/[locale]/download">) {
  const { locale, dict } = await resolveLocale(params);
  const d = dict.download;
  const result = await getReleases();
  const release = result.releases.find((r) => !r.prerelease) ?? result.releases[0] ?? null;

  const targets: { key: string; title: string; sub: string; icon: typeof AppleIcon; asset: ReleaseAsset | null; optional?: boolean }[] =
    release
      ? [
          { key: "mac-arm", title: d.platformMac, sub: d.appleSilicon, icon: AppleIcon, asset: pickAsset(release, "macos", "arm64") },
          { key: "mac-intel", title: d.platformMac, sub: d.intel, icon: AppleIcon, asset: pickAsset(release, "macos", "x64"), optional: true },
          { key: "win", title: d.platformWin, sub: d.winVersions, icon: WindowsIcon, asset: pickAsset(release, "windows", "x64") },
        ]
      : [];
  // Intel Mac kartasi faqat mos fayl mavjud bo'lsa va u Apple Silicon fayli bilan bir xil bo'lmasa ko'rsatiladi
  const armId = targets[0]?.asset?.id;
  const visibleTargets = targets.filter((t) => !t.optional || (t.asset && t.asset.id !== armId && t.asset.arch === "x64"));

  return (
    <Container>
      <PageHeader title={d.title} lead={d.lead} />

      {result.status === "error" ? (
        <Notice tone="danger" role="alert" className="mb-10">
          {d.fetchError}
        </Notice>
      ) : null}

      {release ? (
        <>
          <div className="mb-8 flex flex-wrap items-center gap-3">
            <h2 className="text-2xl font-semibold">v{release.version}</h2>
            <Pill className={release.prerelease ? "border-warning/30 text-warning" : "border-success/30 text-success"}>
              {release.prerelease ? d.prerelease : d.latest}
            </Pill>
            <span className="text-sm text-muted">
              {d.released}: {formatDate(release.publishedAt, locale)}
            </span>
          </div>

          <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {visibleTargets.map((t) => (
              <li key={t.key}>
                <Card className="flex h-full flex-col">
                  <div className="flex items-center gap-3">
                    <t.icon className="size-7" />
                    <div>
                      <h3 className="font-semibold">{t.title}</h3>
                      <p className="text-sm text-muted">{t.sub}</p>
                    </div>
                  </div>
                  {t.asset ? (
                    <>
                      <dl className="mt-6 space-y-2 text-sm">
                        <div className="flex justify-between gap-3">
                          <dt className="text-muted">{d.arch}</dt>
                          <dd>{t.asset.arch}</dd>
                        </div>
                        <div className="flex justify-between gap-3">
                          <dt className="text-muted">{d.size}</dt>
                          <dd>{formatBytes(t.asset.size)}</dd>
                        </div>
                        <div>
                          <dt className="text-muted">{d.sha256}</dt>
                          <dd className="mt-1 flex items-center gap-2">
                            {t.asset.sha256 ? (
                              <>
                                <code className="block truncate font-mono text-xs" title={t.asset.sha256}>
                                  {t.asset.sha256}
                                </code>
                                <CopyButton value={t.asset.sha256} label={d.copy} copiedLabel={d.copied} />
                              </>
                            ) : (
                              <span className="text-xs text-warning">—</span>
                            )}
                          </dd>
                        </div>
                      </dl>
                      <a href={`/api/download/${t.asset.id}`} className={buttonClass("primary", "md", "mt-6 w-full")}>
                        <Download aria-hidden className="size-4" />
                        {d.downloadFor}
                        <span className="sr-only"> {t.asset.name}</span>
                      </a>
                      <p className="mt-2 truncate text-center font-mono text-xs text-muted" title={t.asset.name}>
                        {t.asset.name}
                      </p>
                    </>
                  ) : (
                    <p className="mt-6 text-sm text-muted">{d.noAsset}</p>
                  )}
                </Card>
              </li>
            ))}
          </ul>

          <Notice tone={release.signatureAssets.length ? "success" : "warning"} className="mt-8" title={d.signature}>
            {release.signatureAssets.length ? `${d.signaturePresent} ${release.signatureAssets.join(", ")}` : d.signatureNone}
          </Notice>

          <section aria-labelledby="install-title" className="mt-16 grid gap-8 lg:grid-cols-2">
            <div>
              <h2 id="install-title" className="text-2xl font-semibold">
                {d.install.title}
              </h2>
              <h3 className="mt-6 font-semibold">macOS</h3>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-muted">
                {d.install.mac.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
              <h3 className="mt-6 font-semibold">Windows</h3>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-muted">
                {d.install.win.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </div>
            <div>
              <h2 className="flex items-center gap-2 text-2xl font-semibold">
                <ShieldCheck aria-hidden className="size-6 text-success" />
                {d.verify.title}
              </h2>
              <p className="mt-6 text-sm text-muted">{d.verify.mac}</p>
              <div className="mt-2">
                <CodeBlock code="shasum -a 256 ~/Downloads/<file>.dmg" copy={d.copy} copied={d.copied} />
              </div>
              <p className="mt-5 text-sm text-muted">{d.verify.win}</p>
              <div className="mt-2">
                <CodeBlock code="Get-FileHash $HOME\Downloads\<file>.exe -Algorithm SHA256" copy={d.copy} copied={d.copied} label="powershell" />
              </div>
            </div>
          </section>

          {release.notes.trim() ? (
            <section aria-labelledby="changelog-title" className="mt-16">
              <h2 id="changelog-title" className="text-2xl font-semibold">
                {d.changelog}
              </h2>
              <Card className="mt-6">
                <Markdown source={release.notes} />
              </Card>
            </section>
          ) : null}
          <p className="mt-8">
            <Link href={`/${locale}/releases`} className="text-accent-text hover:underline">
              {d.allReleases} →
            </Link>
          </p>
        </>
      ) : (
        result.status !== "error" && (
          <Card className="border-warning/25">
            <h2 className="text-2xl font-semibold">{d.noRelease.title}</h2>
            <p className="mt-3 max-w-2xl text-muted">{d.noRelease.body}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <span aria-disabled="true" className={buttonClass("primary", "md", "pointer-events-none opacity-50")}>
                <Download aria-hidden className="size-4" /> {d.downloadFor} — {dict.pricing.comingSoon}
              </span>
              <a href={site.desktopRepoUrl} target="_blank" rel="noopener noreferrer" className={buttonClass("secondary")}>
                {dict.common.viewOnGithub}
                <span className="sr-only"> {dict.a11y.external}</span>
              </a>
            </div>
          </Card>
        )
      )}

      <section aria-labelledby="source-title" className="mt-16">
        <h2 id="source-title" className="text-2xl font-semibold">
          {d.source.title}
        </h2>
        <p className="mt-3 max-w-2xl text-muted">{d.source.body}</p>
        <div className="mt-6">
          <CodeBlock code={SOURCE_STEPS} copy={d.copy} copied={d.copied} />
        </div>
        <p className="mt-4">
          <Link href={`/${locale}/docs/installation`} className="text-accent-text hover:underline">
            {dict.common.readDocs} →
          </Link>
        </p>
      </section>
    </Container>
  );
}
