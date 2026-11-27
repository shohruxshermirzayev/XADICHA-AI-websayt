import type { Metadata } from "next";
import { Cpu, HardDrive, Wifi, WifiOff } from "lucide-react";
import { resolveLocale } from "@/lib/i18n/params";
import { Card, Container, PageHeader } from "@/components/ui/primitives";
import { CompatChecker } from "@/components/site/compat-checker";

export async function generateMetadata({ params }: PageProps<"/[locale]/requirements">): Promise<Metadata> {
  const { dict } = await resolveLocale(params);
  return { title: dict.requirements.title, description: dict.requirements.lead };
}

export default async function RequirementsPage({ params }: PageProps<"/[locale]/requirements">) {
  const { dict } = await resolveLocale(params);
  const r = dict.requirements;

  return (
    <Container>
      <PageHeader title={r.title} lead={r.lead} />

      <div className="overflow-x-auto rounded-2xl border border-line">
        <table className="w-full min-w-[640px] text-left text-sm">
          <caption className="sr-only">{r.title}</caption>
          <thead className="bg-white/5">
            <tr>
              <th scope="col" className="px-5 py-4 font-semibold">{r.table.component}</th>
              <th scope="col" className="px-5 py-4 font-semibold">{r.table.minimum}</th>
              <th scope="col" className="px-5 py-4 font-semibold">{r.table.recommended}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {r.table.rows.map(([c, min, rec]) => (
              <tr key={c}>
                <th scope="row" className="px-5 py-4 font-medium">{c}</th>
                <td className="px-5 py-4 text-muted">{min}</td>
                <td className="px-5 py-4 text-muted">{rec}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section id="checker" aria-labelledby="checker-title" className="mt-20 scroll-mt-24">
        <h2 id="checker-title" className="mb-6 text-3xl font-semibold">{dict.checker.title}</h2>
        <CompatChecker t={dict.checker} />
      </section>

      <div className="mt-20 grid gap-5 md:grid-cols-2">
        <Card>
          <Cpu aria-hidden className="size-7 text-accent-text" />
          <h2 className="mt-4 text-xl font-semibold">{r.gpu.title}</h2>
          <p className="mt-3 leading-relaxed text-muted">{r.gpu.body}</p>
        </Card>
        <Card>
          <HardDrive aria-hidden className="size-7 text-cyan-text" />
          <h2 className="mt-4 text-xl font-semibold">{r.storage.title}</h2>
          <p className="mt-3 leading-relaxed text-muted">{r.storage.body}</p>
        </Card>
      </div>

      <section aria-labelledby="offline-title" className="mt-20">
        <h2 id="offline-title" className="text-3xl font-semibold">{r.offline.title}</h2>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <Card>
            <h3 className="flex items-center gap-2 font-semibold"><WifiOff aria-hidden className="size-5 text-success" />{r.offline.worksTitle}</h3>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-muted">{r.offline.works.map((w) => <li key={w}>{w}</li>)}</ul>
          </Card>
          <Card>
            <h3 className="flex items-center gap-2 font-semibold"><Wifi aria-hidden className="size-5 text-warning" />{r.offline.needsTitle}</h3>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-muted">{r.offline.needs.map((w) => <li key={w}>{w}</li>)}</ul>
          </Card>
        </div>
      </section>

      <div className="mt-20 grid gap-5 md:grid-cols-2">
        <section aria-labelledby="prereq-title">
          <h2 id="prereq-title" className="text-2xl font-semibold">{r.prerequisites.title}</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-muted">{r.prerequisites.items.map((i) => <li key={i}>{i}</li>)}</ul>
        </section>
        <section aria-labelledby="ts-title">
          <h2 id="ts-title" className="text-2xl font-semibold">{r.troubleshooting.title}</h2>
          <dl className="mt-4 space-y-4">
            {r.troubleshooting.items.map(([q, a]) => (
              <div key={q}>
                <dt className="font-medium">{q}</dt>
                <dd className="mt-1 text-muted">{a}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </Container>
  );
}
