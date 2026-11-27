import { resolveLocale } from "@/lib/i18n/params";
import { requireStaff } from "@/lib/admin-guard";
import { Card } from "@/components/ui/primitives";
import { getReleases } from "@/lib/releases";

export default async function AdminOverview({ params }: PageProps<"/[locale]/admin">) {
  const { locale, dict } = await resolveLocale(params);
  const s = await requireStaff(locale);
  const count = async (table: string, filter?: (q: ReturnType<typeof base>) => ReturnType<typeof base>) => {
    const q = base(table);
    const { count } = await (filter ? filter(q) : q);
    return count ?? 0;
  };
  function base(table: string) {
    return s.supabase.from(table).select("id", { count: "exact", head: true });
  }
  const [users, tickets, open, downloads, rel] = await Promise.all([
    count("profiles"),
    count("support_tickets"),
    count("support_tickets", (q) => q.in("status", ["open", "in_progress"])),
    count("download_events"),
    getReleases(),
  ]);
  const totalGithubDownloads = rel.releases.flatMap((r) => r.assets).reduce((n, a) => n + a.downloadCount, 0);
  const tiles = [
    { label: dict.admin.users, value: users },
    { label: dict.admin.tickets, value: tickets },
    { label: dict.admin.openTickets, value: open },
    { label: `${dict.admin.downloads} (site)`, value: downloads },
    { label: `${dict.admin.downloads} (GitHub)`, value: totalGithubDownloads },
    { label: dict.nav.releases, value: rel.releases.length },
  ];
  return (
    <div>
      <h1 className="text-3xl font-semibold">{dict.admin.nav.overview}</h1>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {tiles.map((t) => (
          <li key={t.label}>
            <Card>
              <p className="text-sm text-muted">{t.label}</p>
              <p className="mt-2 text-3xl font-semibold">{t.value}</p>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}
