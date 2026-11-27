import { notFound } from "next/navigation";
import { isLocale, type Locale } from "./config";
import { getDictionary } from "./dictionaries";

/** Sahifa parametridan tilni oladi va lug'atni qaytaradi (noto'g'ri til → 404). */
export async function resolveLocale(params: Promise<{ locale: string }>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return { locale: locale as Locale, dict: getDictionary(locale) };
}
