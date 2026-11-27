import type { Metadata } from "next";
import { resolveLocale } from "@/lib/i18n/params";
import { AuthShell } from "@/components/auth/auth-shell";
import { AuthForm } from "@/components/auth/auth-form";
import { updatePassword } from "@/actions/auth";
import { requireUser } from "@/lib/auth";

// Sessiyaga bog'liq: hech qachon statik keshlanmasin.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { robots: { index: false } };

export default async function ResetPage({ params }: PageProps<"/[locale]/reset-password">) {
  const { locale, dict } = await resolveLocale(params);
  await requireUser(locale); // tiklash havolasi orqali vaqtinchalik sessiya bo'lishi shart
  return (
    <AuthShell title={dict.auth.resetTitle}>
      <AuthForm action={updatePassword} fields={["password"]} submit={dict.auth.setPassword} locale={locale} t={dict.auth} common={dict.common} />
    </AuthShell>
  );
}
