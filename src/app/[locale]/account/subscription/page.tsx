import Link from "next/link";
import { resolveLocale } from "@/lib/i18n/params";
import { requireUser } from "@/lib/auth";
import { activeSubscription } from "@/lib/account-data";
import { Card } from "@/components/ui/primitives";
import { formatDate } from "@/lib/utils";

export default async function SubscriptionPage({ params }: PageProps<"/[locale]/account/subscription">) {
  const { locale, dict } = await resolveLocale(params);
  const session = await requireUser(locale);
  const sub = await activeSubscription(session);
  return (
    <div>
      <h1 className="text-3xl font-semibold">{dict.account.nav.subscription}</h1>
      <Card className="mt-6">
        {sub ? (
          <>
            <p className="text-xl font-semibold">{sub.plans?.name}</p>
            <p className="mt-1 text-sm text-muted">{sub.status} · {formatDate(sub.current_period_end, locale)}</p>
          </>
        ) : (
          <p className="text-muted">{dict.account.noSubscription}</p>
        )}
      </Card>
      <p className="mt-6">
        <Link href={`/${locale}/pricing`} className="text-accent-text hover:underline">{dict.nav.pricing} →</Link>
      </p>
    </div>
  );
}
