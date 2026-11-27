import { resolveLocale } from "@/lib/i18n/params";
import { requireUser } from "@/lib/auth";
import { ActionForm } from "@/components/account/forms";
import { updateProfile } from "@/actions/account";
import { Field, Input, Select } from "@/components/ui/form";
import { Card } from "@/components/ui/primitives";
import { locales, localeNames } from "@/lib/i18n/config";

export default async function ProfilePage({ params }: PageProps<"/[locale]/account/profile">) {
  const { locale, dict } = await resolveLocale(params);
  const { user, profile } = await requireUser(locale);
  return (
    <div className="max-w-xl">
      <h1 className="text-3xl font-semibold">{dict.account.nav.profile}</h1>
      <Card className="mt-8">
        <ActionForm action={updateProfile} submit={dict.common.save} okText={dict.account.profileSaved} errorText={dict.common.error}>
          <Field id="email" label={dict.auth.email}>
            <Input id="email" value={user.email ?? ""} readOnly disabled />
          </Field>
          <Field id="fullName" label={dict.auth.fullName}>
            <Input id="fullName" name="fullName" defaultValue={profile?.full_name ?? ""} required minLength={2} maxLength={100} />
          </Field>
          <Field id="preferredLocale" label={dict.account.language}>
            <Select id="preferredLocale" name="preferredLocale" defaultValue={profile?.preferred_locale ?? locale}>
              {locales.map((l) => <option key={l} value={l}>{localeNames[l]}</option>)}
            </Select>
          </Field>
        </ActionForm>
      </Card>
    </div>
  );
}
