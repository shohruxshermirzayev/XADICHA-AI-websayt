import { resolveLocale } from "@/lib/i18n/params";
import { requireAdmin } from "@/lib/admin-guard";
import { refreshReleaseCache } from "@/actions/admin";
import { ActionForm } from "@/components/account/forms";
import { Card, Notice } from "@/components/ui/primitives";
import { getReleases } from "@/lib/releases";
import { formatDate } from "@/lib/utils";
import { site } from "@/lib/site";

export default async function AdminReleases({ params }: PageProps<"/[locale]/admin/releases">) {
  const { locale, dict } = await resolveLocale(params);
  await requireAdmin(locale);
  const r = await getReleases();
  return (
    <div>
      <h1 className="text-3xl font-semibold">{dict.admin.nav.releases}</h1>
      <p className="mt-3 text-sm text-muted">{site.desktopRepo} · {r.status} · {formatDate(r.fetchedAt, locale)}</p>
      {r.status === "error" ? <Notice tone="danger" className="mt-4">{r.message}</Notice> : null}
      <Card className="mt-6">
        <ActionForm action={refreshReleaseCache} submit={dict.admin.refreshReleases} okText={dict.admin.refreshed} errorText={dict.common.error} variant="secondary" />
      </Card>
      <ul className="mt-6 space-y-3">
        {r.releases.map((rel) => (
          <li key={rel.id}>
            <Card>
              <p className="font-medium">v{rel.version} {rel.prerelease ? "(pre)" : ""} · {formatDate(rel.publishedAt, locale)}</p>
              <ul className="mt-2 space-y-1 text-xs text-muted">
                {rel.assets.map((a) => (
                  <li key={a.id} className="font-mono">
                    {a.name} · {a.platform}/{a.arch}/{a.kind} · sha256: {a.sha256 ? `${a.sha256.slice(0, 12)}…` : "—"} · ↓{a.downloadCount}
                  </li>
                ))}
              </ul>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}
