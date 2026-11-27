import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { GithubIcon } from "@/components/site/platform-icons";
import { resolveLocale } from "@/lib/i18n/params";
import { Card, Container, PageHeader } from "@/components/ui/primitives";
import { SupportForm } from "@/components/site/support-form";
import { Faq } from "@/components/site/faq";
import { site } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/support">): Promise<Metadata> {
  const { dict } = await resolveLocale(params);
  return { title: dict.support.title, description: dict.support.lead };
}

export default async function SupportPage({ params }: PageProps<"/[locale]/support">) {
  const { locale, dict } = await resolveLocale(params);
  return (
    <Container>
      <PageHeader title={dict.support.title} lead={dict.support.lead} />
      <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr]">
        <Card className="p-6 sm:p-8">
          <SupportForm t={dict.support} common={dict.common} issuesUrl={site.issuesUrl} />
        </Card>
        <div className="space-y-5">
          <Link href={`/${locale}/docs`} className="glass flex gap-4 rounded-2xl p-5 hover:border-line-strong">
            <BookOpen aria-hidden className="size-6 shrink-0 text-accent-text" />
            <span>
              <span className="font-semibold">{dict.docs.title}</span>
              <span className="mt-1 block text-sm text-muted">{dict.docs.lead}</span>
            </span>
          </Link>
          <a href={site.issuesUrl} target="_blank" rel="noopener noreferrer" className="glass flex gap-4 rounded-2xl p-5 hover:border-line-strong">
            <GithubIcon className="size-6 shrink-0 text-cyan-text" />
            <span>
              <span className="font-semibold">{dict.support.github}</span>
              <span className="mt-1 block text-sm text-muted">{dict.footer.issues}</span>
              <span className="sr-only">{dict.a11y.external}</span>
            </span>
          </a>
        </div>
      </div>
      <section aria-labelledby="faq" className="mt-20">
        <h2 id="faq" className="mb-8 text-3xl font-semibold">{dict.home.faq.title}</h2>
        <Faq items={dict.home.faq.items} />
      </section>
    </Container>
  );
}
