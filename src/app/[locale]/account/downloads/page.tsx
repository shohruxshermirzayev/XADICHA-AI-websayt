import { resolveLocale } from "@/lib/i18n/params";
import { requireUser } from "@/lib/auth";
import { formatDate } from "@/lib/utils";

interface Ev { id: string; release_version: string; asset_name: string; platform: string; created_at: string }

export default async function DownloadsPage({ params }: PageProps<"/[locale]/account/downloads">) {
  const { locale, dict } = await resolveLocale(params);
  const session = await requireUser(locale);
  const { data } = await session.supabase
    .from("download_events")
    .select("id, release_version, asset_name, platform, created_at")
    .eq("user_id", session.user.id)
    .order("created_at", { ascending: false })
    .limit(100);
  const rows = (data ?? []) as Ev[];
  return (
    <div>
      <h1 className="text-3xl font-semibold">{dict.account.nav.downloads}</h1>
      {rows.length ? (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-line">
          <table className="w-full text-sm">
            <thead className="bg-white/5 text-left">
              <tr>
                <th scope="col" className="px-4 py-3">{dict.account.file}</th>
                <th scope="col" className="px-4 py-3">v</th>
                <th scope="col" className="px-4 py-3">{dict.account.date}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3 font-mono text-xs">{r.asset_name}</td>
                  <td className="px-4 py-3">{r.release_version}</td>
                  <td className="px-4 py-3 text-muted">{formatDate(r.created_at, locale)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="mt-6 text-muted">{dict.account.noDownloads}</p>
      )}
    </div>
  );
}
