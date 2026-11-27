import type { Metadata } from "next";
import Link from "next/link";
import { resolveLocale } from "@/lib/i18n/params";
import { AuthShell } from "@/components/auth/auth-shell";
import { AuthForm } from "@/components/auth/auth-form";
import { signIn } from "@/actions/auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { safeNextPath } from "@/lib/safe-redirect";

export const metadata: Metadata = { robots: { index: false } };

export default async function LoginPage({ params, searchParams }: PageProps<"/[locale]/login">) {
  const { locale, dict } = await resolveLocale(params);
  const sp = await searchParams;
  const configured = isSupabaseConfigured();
  const next = safeNextPath(typeof sp.next === "string" ? sp.next : null, `/${locale}/account`);
  return (
    <AuthShell
      title={dict.auth.loginTitle}
      notice={!configured ? dict.common.notConfigured : sp.error ? dict.common.error : undefined}
      footer={
        <>
          {dict.auth.noAccount}{" "}
          <Link href={`/${locale}/register`} className="text-accent-text hover:underline">{dict.auth.register}</Link>
        </>
      }
    >
      <AuthForm action={signIn} fields={["email", "password"]} submit={dict.auth.login} locale={locale} next={next} t={dict.auth} common={dict.common} disabled={!configured} />
      <p className="mt-5 text-center text-sm">
        <Link href={`/${locale}/forgot-password`} className="text-muted hover:text-fg">{dict.auth.forgot}</Link>
      </p>
    </AuthShell>
  );
}
