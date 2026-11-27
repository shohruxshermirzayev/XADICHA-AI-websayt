import type { Metadata } from "next";
import { Check, Minus } from "lucide-react";
import { resolveLocale } from "@/lib/i18n/params";
import { Container, Notice, PageHeader, Pill } from "@/components/ui/primitives";
import { buttonClass } from "@/components/ui/button";
import { getPlans } from "@/lib/plans";
import { cn } from "@/lib/utils";
import Link from "next/link";

export const revalidate = 300;

export async function generateMetadata({ params }: PageProps<"/[locale]/pricing">): Promise<Metadata> {
  const { dict } = await resolveLocale(params);
  return { title: dict.pricing.title, description: dict.pricing.lead };
}

export default async function PricingPage({ params }: PageProps<"/[locale]/pricing">) {
  const { locale, dict } = await resolveLocale(params);
  const t = dict.pricing;
  const { plans } = await getPlans();

  const price = (p: (typeof plans)[number]) => {
    if (p.priceMonthly === 0) return t.free;
    if (p.priceMonthly == null || !p.currency) return t.priceTbd;
    const fmt = new Intl.NumberFormat(locale === "uz" ? "uz-Latn-UZ" : locale, { style: "currency", currency: p.currency, maximumFractionDigits: 2 });
    return `${fmt.format(p.priceMonthly)}${t.perMonth}`;
  };

  const allFeatures = Array.from(new Set(plans.flatMap((p) => p.features.map((f) => f.label[locale]))));

  return (
    <Container>
      <PageHeader title={t.title} lead={t.lead} />
      <ul className="grid gap-5 lg:grid-cols-3">
        {plans.map((p, i) => {
          const available = p.availability === "available";
          return (
            <li key={p.code} className={cn("glass flex flex-col rounded-3xl p-7", i === 1 && "border-accent/40")}>
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">{p.name}</h2>
                <Pill className={available ? "border-success/30 text-success" : ""}>{available ? t.current : t.comingSoon}</Pill>
              </div>
              <p className="mt-4 text-3xl font-semibold">{price(p)}</p>
              <p className="mt-3 text-muted">{p.description[locale]}</p>
              <ul className="mt-6 flex-1 space-y-3 text-sm">
                {p.features.map((f) => (
                  <li key={f.label.en} className="flex gap-3">
                    {f.included ? (
                      <Check aria-hidden className="size-5 shrink-0 text-success" />
                    ) : (
                      <Minus aria-hidden className="size-5 shrink-0 text-muted" />
                    )}
                    <span className={f.included ? "" : "text-muted"}>
                      <span className="sr-only">{f.included ? t.included : t.notIncluded}: </span>
                      {f.label[locale]}
                    </span>
                  </li>
                ))}
              </ul>
              {available ? (
                <Link href={`/${locale}/download`} className={buttonClass("primary", "md", "mt-8")}>
                  {dict.nav.download}
                </Link>
              ) : (
                <span aria-disabled="true" className={buttonClass("secondary", "md", "pointer-events-none mt-8 opacity-60")}>
                  {t.comingSoon}
                </span>
              )}
            </li>
          );
        })}
      </ul>

      <section aria-labelledby="compare-title" className="mt-20">
        <h2 id="compare-title" className="text-2xl font-semibold">{t.compare}</h2>
        <div className="mt-6 overflow-x-auto rounded-2xl border border-line">
          <table className="w-full min-w-[560px] text-sm">
            <thead className="bg-white/5">
              <tr>
                <th scope="col" className="px-5 py-4 text-left font-semibold"><span className="sr-only">Feature</span></th>
                {plans.map((p) => (
                  <th key={p.code} scope="col" className="px-5 py-4 text-center font-semibold">{p.name}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {allFeatures.map((label) => (
                <tr key={label}>
                  <th scope="row" className="px-5 py-3.5 text-left font-normal text-muted">{label}</th>
                  {plans.map((p) => {
                    const f = p.features.find((x) => x.label[locale] === label);
                    const inPlan = f?.included ?? false;
                    return (
                      <td key={p.code} className="px-5 py-3.5 text-center">
                        {inPlan ? <Check aria-hidden className="mx-auto size-5 text-success" /> : <Minus aria-hidden className="mx-auto size-5 text-muted" />}
                        <span className="sr-only">{inPlan ? t.included : t.notIncluded}</span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Notice className="mt-8">{t.noPayments}</Notice>
      </section>
    </Container>
  );
}
