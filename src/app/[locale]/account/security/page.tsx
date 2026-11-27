import { resolveLocale } from "@/lib/i18n/params";
import { requireUser } from "@/lib/auth";
import { AuthForm } from "@/components/auth/auth-form";
import { ActionForm } from "@/components/account/forms";
import { updatePassword } from "@/actions/auth";
import { signOutOtherSessions } from "@/actions/account";
import { Card } from "@/components/ui/primitives";

export default async function SecurityPage({ params }: PageProps<"/[locale]/account/security">) {
  const { locale, dict } = await resolveLocale(params);
  await requireUser(locale);
  return (
    <div className="max-w-xl space-y-8">
      <h1 className="text-3xl font-semibold">{dict.account.nav.security}</h1>
      <Card>
        <h2 className="mb-5 text-lg font-semibold">{dict.account.changePassword}</h2>
        <AuthForm action={updatePassword} fields={["password"]} submit={dict.auth.setPassword} locale={locale} t={dict.auth} common={dict.common} />
      </Card>
      <Card>
        <h2 className="mb-5 text-lg font-semibold">{dict.account.signOutOthers}</h2>
        <ActionForm action={signOutOtherSessions} submit={dict.account.signOutOthers} okText={dict.account.signedOutOthers} errorText={dict.common.error} variant="secondary" />
      </Card>
    </div>
  );
}
