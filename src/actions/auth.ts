"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { emailOnlySchema, loginSchema, passwordSchema, registerSchema } from "@/lib/validation";
import { rateLimit } from "@/lib/rate-limit";
import { clientFingerprint } from "@/lib/request";
import { isLocale, defaultLocale, type Locale } from "@/lib/i18n/config";
import { site } from "@/lib/site";
import { safeNextPath } from "@/lib/safe-redirect";

export type AuthState =
  | { status: "idle" }
  | { status: "ok"; message: "checkEmail" | "resetSent" | "passwordUpdated" }
  | { status: "error"; message: "invalidCredentials" | "emailNotConfirmed" | "invalid" | "rateLimited" | "notConfigured" | "generic" };

function localeOf(form: FormData): Locale {
  const l = String(form.get("locale") ?? "");
  return isLocale(l) ? l : defaultLocale;
}

async function limited(kind: string) {
  const fp = await clientFingerprint();
  return !rateLimit(`auth:${kind}:${fp}`, 10, 15 * 60 * 1000).allowed;
}

export async function signIn(_p: AuthState, form: FormData): Promise<AuthState> {
  const locale = localeOf(form);
  const supabase = await createClient();
  if (!supabase) return { status: "error", message: "notConfigured" };
  if (await limited("login")) return { status: "error", message: "rateLimited" };
  const parsed = loginSchema.safeParse({ email: form.get("email"), password: form.get("password") });
  if (!parsed.success) return { status: "error", message: "invalid" };
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    if (error.code === "email_not_confirmed") return { status: "error", message: "emailNotConfirmed" };
    return { status: "error", message: "invalidCredentials" };
  }
  redirect(safeNextPath(String(form.get("next") ?? ""), `/${locale}/account`));
}

export async function signUp(_p: AuthState, form: FormData): Promise<AuthState> {
  const locale = localeOf(form);
  const supabase = await createClient();
  if (!supabase) return { status: "error", message: "notConfigured" };
  if (await limited("register")) return { status: "error", message: "rateLimited" };
  const parsed = registerSchema.safeParse({
    fullName: form.get("fullName"),
    email: form.get("email"),
    password: form.get("password"),
  });
  if (!parsed.success) return { status: "error", message: "invalid" };
  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: `${site.url}/auth/confirm?next=/${locale}/account`,
      data: { full_name: parsed.data.fullName, preferred_locale: locale },
    },
  });
  // Email mavjudligini oshkor qilmaslik uchun har doim bir xil javob.
  if (error && error.code !== "user_already_exists") return { status: "error", message: "generic" };
  return { status: "ok", message: "checkEmail" };
}

export async function requestPasswordReset(_p: AuthState, form: FormData): Promise<AuthState> {
  const locale = localeOf(form);
  const supabase = await createClient();
  if (!supabase) return { status: "error", message: "notConfigured" };
  if (await limited("reset")) return { status: "error", message: "rateLimited" };
  const parsed = emailOnlySchema.safeParse({ email: form.get("email") });
  if (!parsed.success) return { status: "error", message: "invalid" };
  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${site.url}/auth/confirm?next=/${locale}/reset-password`,
  });
  return { status: "ok", message: "resetSent" };
}

export async function updatePassword(_p: AuthState, form: FormData): Promise<AuthState> {
  const supabase = await createClient();
  if (!supabase) return { status: "error", message: "notConfigured" };
  const parsed = passwordSchema.safeParse({ password: form.get("password") });
  if (!parsed.success) return { status: "error", message: "invalid" };
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { status: "error", message: "invalidCredentials" };
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { status: "error", message: "generic" };
  return { status: "ok", message: "passwordUpdated" };
}

export async function signOut(form: FormData) {
  const locale = localeOf(form);
  const supabase = await createClient();
  await supabase?.auth.signOut();
  redirect(`/${locale}`);
}
