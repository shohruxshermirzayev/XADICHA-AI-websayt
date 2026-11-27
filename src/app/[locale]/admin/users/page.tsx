import { resolveLocale } from "@/lib/i18n/params";
import { requireAdmin } from "@/lib/admin-guard";
import { setUserRole } from "@/actions/admin";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import type { Profile } from "@/lib/auth";

export default async function AdminUsers({ params }: PageProps<"/[locale]/admin/users">) {
  const { locale, dict } = await resolveLocale(params);
  const s = await requireAdmin(locale);
  const { data } = await s.supabase
    .from("profiles")
    .select("id, email, full_name, preferred_locale, role, created_at")
    .order("created_at", { ascending: false })
    .limit(200);
  const users = (data ?? []) as Profile[];
  return (
    <div>
      <h1 className="text-3xl font-semibold">{dict.admin.users}</h1>
      <div className="mt-6 overflow-x-auto rounded-2xl border border-line">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-white/5 text-left">
            <tr>
              <th scope="col" className="px-4 py-3">Email</th>
              <th scope="col" className="px-4 py-3">{dict.auth.fullName}</th>
              <th scope="col" className="px-4 py-3">{dict.admin.role}</th>
              <th scope="col" className="px-4 py-3">{dict.account.date}</th>
              <th scope="col" className="px-4 py-3"><span className="sr-only">{dict.admin.action}</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3">{u.email}</td>
                <td className="px-4 py-3 text-muted">{u.full_name}</td>
                <td className="px-4 py-3">{u.role}</td>
                <td className="px-4 py-3 text-muted">{formatDate(u.created_at, locale)}</td>
                <td className="px-4 py-3 text-right">
                  {u.id !== s.user.id ? (
                    <form action={setUserRole}>
                      <input type="hidden" name="userId" value={u.id} />
                      <input type="hidden" name="role" value={u.role === "admin" ? "user" : "admin"} />
                      <Button type="submit" size="sm" variant={u.role === "admin" ? "danger" : "secondary"}>
                        {u.role === "admin" ? dict.admin.makeUser : dict.admin.makeAdmin}
                      </Button>
                    </form>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
