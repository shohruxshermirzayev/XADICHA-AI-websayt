import type { Metadata } from "next";
import { resolveLocale } from "@/lib/i18n/params";
import { AuthShell } from "@/components/auth/auth-shell";
import { AuthForm } from "@/components/auth/auth-form";
import { requestPasswordReset } from "@/actions/auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = { robots: { index: false } };

export default async function ForgotPage({ params }: PageProps<"/[locale]/forgot-password">) {
  const { locale, dict } = await resolveLocale(params);
  const configured = isSupabaseConfigured();
  return (
    <AuthShell title={dict.auth.forgotTitle} notice={configured ? undefined : dict.common.notConfigured}>
      <AuthForm action={requestPasswordReset} fields={["email"]} submit={dict.auth.sendReset} locale={locale} t={dict.auth} common={dict.common} disabled={!configured} />
    </AuthShell>
  );
}
