import type { Metadata } from "next";
import { resolveLocale } from "@/lib/i18n/params";
import { Container, PageHeader } from "@/components/ui/primitives";
import { FeatureExplorer, type FeatureGroup } from "@/components/site/feature-explorer";
import { categoryOrder, features } from "@/lib/content/features";

export async function generateMetadata({ params }: PageProps<"/[locale]/features">): Promise<Metadata> {
  const { dict } = await resolveLocale(params);
  return { title: dict.features.title, description: dict.features.lead };
}

export default async function FeaturesPage({ params }: PageProps<"/[locale]/features">) {
  const { locale, dict } = await resolveLocale(params);
  const platformName = { macos: "macOS", windows: "Windows" } as const;
  const groups: FeatureGroup[] = categoryOrder
    .map((cat) => ({
      key: cat,
      title: dict.features.categories[cat],
      items: features
        .filter((f) => f.category === cat)
        .map((f) => ({
          id: f.id,
          status: f.status,
          title: f.title[locale],
          body: f.body[locale],
          platforms: f.platforms.map((p) => platformName[p]),
        })),
    }))
    .filter((g) => g.items.length);

  return (
    <Container>
      <PageHeader title={dict.features.title} lead={dict.features.lead} />
      <FeatureExplorer
        groups={groups}
        labels={{
          all: dict.features.filterAll,
          legend: dict.features.legend,
          statuses: { available: dict.status.available, experimental: dict.status.experimental, planned: dict.status.planned },
          hints: {
            available: dict.status.availableHint,
            experimental: dict.status.experimentalHint,
            planned: dict.status.plannedHint,
          },
        }}
      />
    </Container>
  );
}
