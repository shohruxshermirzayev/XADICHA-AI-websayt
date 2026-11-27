import type { MetadataRoute } from "next";
import { locales } from "@/lib/i18n/config";
import { docs } from "@/lib/content/docs";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", "/features", "/download", "/requirements", "/pricing", "/releases", "/docs", "/support", ...docs.map((d) => `/docs/${d.slug}`)];
  return paths.flatMap((p) =>
    locales.map((l) => ({
      url: `${site.url}/${l}${p}`,
      alternates: { languages: Object.fromEntries(locales.map((x) => [x, `${site.url}/${x}${p}`])) },
    })),
  );
}
