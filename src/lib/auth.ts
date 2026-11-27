import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import type { Locale } from "@/lib/i18n/config";

export type Role = "user" | "support" | "admin";

export interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
  preferred_locale: Locale | null;
  role: Role;
  created_at: string;
}

export interface Session {
  user: User;
  profile: Profile | null;
  supabase: NonNullable<Awaited<ReturnType<typeof createClient>>>;
}

/** Joriy foydalanuvchi (getUser — token Supabase serverida tekshiriladi). */
export const getSession = cache(async function getSession(): Promise<Session | null> {
  const supabase = await createClient();
  if (!supabase) return null;
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;
  const { data: profile } = await supabase
    .from("profiles")
    .select("id, email, full_name, preferred_locale, role, created_at")
    .eq("id", data.user.id)
    .maybeSingle<Profile>();
  return { user: data.user, profile: profile ?? null, supabase };
});

export async function requireUser(locale: Locale): Promise<Session> {
  const session = await getSession();
  if (!session) redirect(`/${locale}/login`);
  return session;
}

export function isStaff(profile: Profile | null): boolean {
  return profile?.role === "admin" || profile?.role === "support";
}

export function isAdmin(profile: Profile | null): boolean {
  return profile?.role === "admin";
}
