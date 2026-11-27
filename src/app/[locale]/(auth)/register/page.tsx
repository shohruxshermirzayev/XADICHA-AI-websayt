import type { Metadata } from "next";
import Link from "next/link";
import { resolveLocale } from "@/lib/i18n/params";
import { AuthShell } from "@/components/auth/auth-shell";
import { AuthForm } from "@/components/auth/auth-form";
import { signUp } from "@/actions/auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = { robots: { index: false } };

export default async function RegisterPage({ params }: PageProps<"/[locale]/register">) {
  const { locale, dict } = await resolveLocale(params);
  const configured = isSupabaseConfigured();
  return (
    <AuthShell
      title={dict.auth.registerTitle}
      notice={configured ? undefined : dict.common.notConfigured}
      footer={
        <>
          {dict.auth.haveAccount}{" "}
          <Link href={`/${locale}/login`} className="text-accent-text hover:underline">{dict.auth.login}</Link>
        </>
      }
    >
      <AuthForm action={signUp} fields={["fullName", "email", "password"]} submit={dict.auth.register} locale={locale} t={dict.auth} common={dict.common} disabled={!configured} />
    </AuthShell>
  );
}
