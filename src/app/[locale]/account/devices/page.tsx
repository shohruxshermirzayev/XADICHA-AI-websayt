import { resolveLocale } from "@/lib/i18n/params";
import { requireUser } from "@/lib/auth";
import { removeDevice } from "@/actions/account";
import { Button } from "@/components/ui/button";
import { Card, Notice } from "@/components/ui/primitives";
import { formatDate } from "@/lib/utils";

interface Device { id: string; name: string; platform: string; arch: string | null; app_version: string | null; last_seen_at: string | null }

export default async function DevicesPage({ params }: PageProps<"/[locale]/account/devices">) {
  const { locale, dict } = await resolveLocale(params);
  const session = await requireUser(locale);
  const { data } = await session.supabase
    .from("registered_devices")
    .select("id, name, platform, arch, app_version, last_seen_at")
    .eq("user_id", session.user.id)
    .order("last_seen_at", { ascending: false });
  const devices = (data ?? []) as Device[];
  return (
    <div>
      <h1 className="text-3xl font-semibold">{dict.account.nav.devices}</h1>
      <Notice className="mt-6">{dict.account.devicesHint}</Notice>
      {devices.length ? (
        <ul className="mt-6 space-y-3">
          {devices.map((d) => (
            <li key={d.id}>
              <Card className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-medium">{d.name}</p>
                  <p className="text-sm text-muted">
                    {d.platform}{d.arch ? ` · ${d.arch}` : ""}{d.app_version ? ` · v${d.app_version}` : ""} · {dict.account.lastSeen}: {formatDate(d.last_seen_at, locale)}
                  </p>
                </div>
                <form action={removeDevice}>
                  <input type="hidden" name="id" value={d.id} />
                  <Button type="submit" variant="danger" size="sm">{dict.account.removeDevice}</Button>
                </form>
              </Card>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-6 text-muted">{dict.account.noDevices}</p>
      )}
    </div>
  );
}
