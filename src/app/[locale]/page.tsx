import type { Metadata } from "next";
import Link from "next/link";
import {
  Accessibility,
  ArrowRight,
  Bot,
  Cpu,
  Download,
  Globe2,
  HardDrive,
  Languages,
  Lock,
  MemoryStick,
  Mic,
  MonitorSmartphone,
  Sparkles,
} from "lucide-react";
import { resolveLocale } from "@/lib/i18n/params";
import { Container, Eyebrow, Notice, Pill, SectionTitle } from "@/components/ui/primitives";
import { ButtonLink } from "@/components/ui/button";
import { Orb } from "@/components/home/orb";
import { CommandDemo } from "@/components/home/command-demo";
import { Faq } from "@/components/site/faq";
import { getLatestRelease } from "@/lib/releases";
import { formatDate } from "@/lib/utils";
import { AppleIcon, WindowsIcon } from "@/components/site/platform-icons";

export const revalidate = 600;

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { dict } = await resolveLocale(params);
  return { title: { absolute: dict.meta.title } };
}

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale, dict } = await resolveLocale(params);
  const h = dict.home;
  const { latest } = await getLatestRelease();
  const p = (path: string) => `/${locale}${path}`;

  const sections = [
    { key: "voice", icon: Mic, data: h.sections.voice },
    { key: "control", icon: MonitorSmartphone, data: h.sections.control },
    { key: "accessibility", icon: Accessibility, data: h.sections.accessibility },
    { key: "productivity", icon: Sparkles, data: h.sections.productivity },
    { key: "browser", icon: Globe2, data: h.sections.browser },
    { key: "privacy", icon: Lock, data: h.sections.privacy },
  ] as const;

  return (
    <>
      {/* HERO */}
      <section aria-labelledby="hero-title" className="relative overflow-hidden">
        <div aria-hidden className="bg-grid pointer-events-none absolute inset-0 -z-10" />
        <Container className="grid items-center gap-14 pb-20 pt-16 sm:pt-24 lg:grid-cols-[1.15fr_0.85fr] lg:pb-28">
          <div className="animate-fade-up">
            <Eyebrow>{h.eyebrow}</Eyebrow>
            <h1 id="hero-title" className="mt-5 text-5xl font-semibold leading-[1.05] sm:text-7xl">
              <span className="text-gradient">{h.title}</span>
            </h1>
            <p className="mt-6 text-xl font-medium text-fg sm:text-2xl">{h.subtitle}</p>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">{h.lead}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <ButtonLink href={p("/download")} size="lg">
                <Download aria-hidden className="size-5" />
                {h.ctaDownload}
              </ButtonLink>
              <ButtonLink href={p("/features")} size="lg" variant="secondary">
                {h.ctaFeatures}
                <ArrowRight aria-hidden className="size-5" />
              </ButtonLink>
            </div>
            <ul className="mt-8 flex flex-wrap items-center gap-2" aria-label={dict.common.platforms}>
              <li>
                <Pill>
                  <AppleIcon className="size-3.5" /> macOS
                </Pill>
              </li>
              <li>
                <Pill>
                  <WindowsIcon className="size-3.5" /> Windows
                </Pill>
              </li>
              <li>
                <Pill className="border-warning/30 text-warning">{dict.status.devBuild}</Pill>
              </li>
            </ul>
          </div>
          <div className="relative mx-auto w-full max-w-[18rem] sm:max-w-xs lg:max-w-sm">
            <Orb className="w-full" />
          </div>
        </Container>
      </section>

      <Container>
        <Notice tone="warning" className="mb-20">
          {h.devNotice}
        </Notice>

        {/* PRODUCT INTRO + DEMO */}
        <section aria-labelledby="intro-title" className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <Bot aria-hidden className="size-10 text-accent-text" />
            <h2 id="intro-title" className="mt-5 text-3xl font-semibold sm:text-4xl">
              {h.intro.title}
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-muted">{h.intro.body}</p>
          </div>
          <CommandDemo
            title={h.demo.title}
            caption={h.demo.caption}
            command={h.demo.command}
            steps={h.demo.steps}
            replay={h.demo.replay}
            illustration={dict.common.illustration}
          />
        </section>

        {/* CAPABILITY SECTIONS */}
        <section aria-labelledby="caps-title" className="mt-32">
          <h2 id="caps-title" className="sr-only">
            {dict.nav.features}
          </h2>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {sections.map(({ key, icon: Icon, data }) => (
              <li key={key} className="glass group rounded-2xl p-6 transition-colors hover:border-line-strong">
                <span className="flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-accent/25 to-cyan/15 text-accent-text">
                  <Icon aria-hidden className="size-5" />
                </span>
                <h3 className="mt-5 text-lg font-semibold">{data.title}</h3>
                <p className="mt-2 leading-relaxed text-muted">{data.body}</p>
              </li>
            ))}
          </ul>
          <div className="mt-8">
            <Link href={p("/features")} className="inline-flex items-center gap-2 text-accent-text hover:underline">
              {h.ctaFeatures} <ArrowRight aria-hidden className="size-4" />
            </Link>
          </div>
        </section>

        {/* LANGUAGES */}
        <section aria-labelledby="lang-title" className="mt-32 grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-center">
          <div>
            <Languages aria-hidden className="size-10 text-cyan-text" />
            <h2 id="lang-title" className="mt-5 text-3xl font-semibold sm:text-4xl">
              {h.languages.title}
            </h2>
            <p className="mt-4 text-lg text-muted">{h.languages.body}</p>
          </div>
          <ul className="grid gap-4 sm:grid-cols-3">
            {[
              { code: "UZ", label: h.languages.uz, sample: "Ovozni 40 ga qo‘y · Овозни 40 га қўй" },
              { code: "RU", label: h.languages.ru, sample: "Сделай тише" },
              { code: "EN", label: h.languages.en, sample: "Brightness down" },
            ].map((l) => (
              <li key={l.code} className="glass rounded-2xl p-5">
                <span className="font-mono text-sm text-accent-text">{l.code}</span>
                <p className="mt-2 font-semibold">{l.label}</p>
                <p className="mt-3 text-sm text-muted" lang={l.code.toLowerCase()}>
                  “{l.sample}”
                </p>
              </li>
            ))}
          </ul>
        </section>

        {/* SCREENSHOTS & VIDEO — honest pending state */}
        <section aria-labelledby="shots-title" className="mt-32">
          <div className="glass relative overflow-hidden rounded-3xl p-8 sm:p-12">
            <div aria-hidden className="absolute -right-24 -top-24 size-72 rounded-full bg-accent/20 blur-3xl" />
            <h2 id="shots-title" className="text-3xl font-semibold">
              {h.screenshots.title}
            </h2>
            <p className="mt-4 max-w-2xl text-lg text-muted">{h.screenshots.body}</p>
            <p className="mt-6">
              <Pill>{h.screenshots.pending}</Pill>
            </p>
          </div>
        </section>

        {/* REQUIREMENTS PREVIEW */}
        <section aria-labelledby="req-title" className="mt-32">
          <SectionTitle id="req-title" title={h.requirementsPreview.title} />
          <ul className="grid gap-4 sm:grid-cols-3">
            {[
              { icon: MemoryStick, text: h.requirementsPreview.ram },
              { icon: HardDrive, text: h.requirementsPreview.disk },
              { icon: Cpu, text: h.requirementsPreview.os },
            ].map(({ icon: Icon, text }) => (
              <li key={text} className="glass flex items-center gap-4 rounded-2xl p-5">
                <Icon aria-hidden className="size-6 shrink-0 text-cyan-text" />
                <span>{text}</span>
              </li>
            ))}
          </ul>
          <div className="mt-6">
            <ButtonLink href={p("/requirements#checker")} variant="secondary">
              {h.requirementsPreview.cta}
              <ArrowRight aria-hidden className="size-4" />
            </ButtonLink>
          </div>
        </section>

        {/* DOWNLOAD CTA */}
        <section aria-labelledby="dl-title" className="mt-32">
          <div className="relative overflow-hidden rounded-3xl border border-accent/30 bg-gradient-to-br from-accent/20 via-bg-2 to-cyan/10 p-8 text-center sm:p-14">
            <h2 id="dl-title" className="text-3xl font-semibold sm:text-4xl">
              {h.downloadCta.title}
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-muted">
              {latest
                ? `${dict.download.latest}: v${latest.version} · ${formatDate(latest.publishedAt, locale)}`
                : h.downloadCta.body}
            </p>
            <div className="mt-8 flex justify-center">
              <ButtonLink href={p("/download")} size="lg">
                <Download aria-hidden className="size-5" />
                {h.ctaDownload}
              </ButtonLink>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section aria-labelledby="faq-title" className="mt-32">
          <SectionTitle id="faq-title" title={h.faq.title} />
          <Faq items={h.faq.items} />
        </section>
      </Container>
    </>
  );
}
