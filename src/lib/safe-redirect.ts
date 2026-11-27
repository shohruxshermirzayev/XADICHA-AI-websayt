import { isLocale } from "@/lib/i18n/config";

/** Faqat sayt ichidagi nisbiy yo'llarga ruxsat (ochiq redirect'dan himoya). */
export function safeNextPath(next: string | null | undefined, fallback: string): string {
  if (!next) return fallback;
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  if (/[\r\n]/.test(next)) return fallback;
  const seg = next.split("/")[1];
  return isLocale(seg) ? next : fallback;
}
