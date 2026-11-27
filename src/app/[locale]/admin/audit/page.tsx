import { resolveLocale } from "@/lib/i18n/params";
import { requireAdmin } from "@/lib/admin-guard";

interface Row { id: number; action: string; target: string | null; details: unknown; created_at: string; profiles: { email: string | null } | null }

export default async function AdminAudit({ params }: PageProps<"/[locale]/admin/audit">) {
  const { locale, dict } = await resolveLocale(params);
  const s = await requireAdmin(locale);
  const { data } = await s.supabase
    .from("audit_logs")
    .select("id, action, target, details, created_at, profiles(email)")
    .order("created_at", { ascending: false })
    .limit(200);
  const rows = (data ?? []) as unknown as Row[];
  return (
    <div>
      <h1 className="text-3xl font-semibold">{dict.admin.nav.audit}</h1>
      {rows.length ? (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-line">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-white/5 text-left">
              <tr>
                <th scope="col" className="px-4 py-3">{dict.account.date}</th>
                <th scope="col" className="px-4 py-3">{dict.admin.actor}</th>
                <th scope="col" className="px-4 py-3">{dict.admin.action}</th>
                <th scope="col" className="px-4 py-3">{dict.admin.target}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="whitespace-nowrap px-4 py-3 text-muted">{new Date(r.created_at).toISOString().replace("T", " ").slice(0, 19)}</td>
                  <td className="px-4 py-3">{r.profiles?.email ?? "—"}</td>
                  <td className="px-4 py-3 font-mono text-xs">{r.action}</td>
                  <td className="px-4 py-3 font-mono text-xs text-muted">{r.target}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="mt-6 text-muted">{dict.admin.noData}</p>
      )}
    </div>
  );
}
