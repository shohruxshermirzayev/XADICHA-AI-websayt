import { resolveLocale } from "@/lib/i18n/params";
import { requireUser } from "@/lib/auth";
import { Card } from "@/components/ui/primitives";
import { formatDate } from "@/lib/utils";

interface License { id: string; key_hint: string; status: string; seats: number; expires_at: string | null; plans: { name: string } | null }

export default async function LicensePage({ params }: PageProps<"/[locale]/account/license">) {
  const { locale, dict } = await resolveLocale(params);
  const session = await requireUser(locale);
  const { data } = await session.supabase
    .from("licenses")
    .select("id, key_hint, status, seats, expires_at, plans(name)")
    .eq("user_id", session.user.id);
  const licenses = (data ?? []) as unknown as License[];
  return (
    <div>
      <h1 className="text-3xl font-semibold">{dict.account.nav.license}</h1>
      {licenses.length ? (
        <ul className="mt-6 space-y-3">
          {licenses.map((l) => (
            <li key={l.id}>
              <Card>
                <p className="font-medium">{l.plans?.name ?? "—"} · {l.status}</p>
                <p className="mt-1 text-sm text-muted">
                  {dict.account.licenseKey}: <code className="font-mono">••••{l.key_hint}</code> · {l.seats} · {formatDate(l.expires_at, locale)}
                </p>
              </Card>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-6 text-muted">{dict.account.noLicenses}</p>
      )}
    </div>
  );
}
