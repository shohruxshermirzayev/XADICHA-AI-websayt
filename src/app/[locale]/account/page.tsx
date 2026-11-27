import Link from "next/link";
import { resolveLocale } from "@/lib/i18n/params";
import { requireUser } from "@/lib/auth";
import { activeSubscription, countRows } from "@/lib/account-data";
import { Card } from "@/components/ui/primitives";

export default async function AccountOverview({ params }: PageProps<"/[locale]/account">) {
  const { locale, dict } = await resolveLocale(params);
  const session = await requireUser(locale);
  const [devices, tickets, downloads, sub] = await Promise.all([
    countRows(session, "registered_devices"),
    countRows(session, "support_tickets"),
    countRows(session, "download_events"),
    activeSubscription(session),
  ]);
  const a = dict.account;
  const tiles = [
    { label: a.plan, value: sub?.plans?.name ?? a.freePlan, href: "subscription" },
    { label: a.nav.devices, value: devices, href: "devices" },
    { label: a.tickets, value: tickets, href: "support" },
    { label: a.nav.downloads, value: downloads, href: "downloads" },
  ];
  return (
    <div>
      <h1 className="text-3xl font-semibold">
        {a.welcome}, {session.profile?.full_name || session.user.email}
      </h1>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {tiles.map((t) => (
          <li key={t.label}>
            <Link href={`/${locale}/account/${t.href}`} className="block">
              <Card className="hover:border-line-strong">
                <p className="text-sm text-muted">{t.label}</p>
                <p className="mt-2 text-2xl font-semibold">{t.value}</p>
              </Card>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-8 text-sm text-muted">{a.devicesHint}</p>
    </div>
  );
}
