import "server-only";
import { notFound } from "next/navigation";
import { requireUser, isAdmin, isStaff } from "@/lib/auth";
import type { Locale } from "@/lib/i18n/config";

/** Har bir admin sahifasi o'zi ham tekshiradi (layout'ga tayanmaydi). */
export async function requireStaff(locale: Locale) {
  const s = await requireUser(locale);
  if (!isStaff(s.profile)) notFound();
  return s;
}
export async function requireAdmin(locale: Locale) {
  const s = await requireUser(locale);
  if (!isAdmin(s.profile)) notFound();
  return s;
}
