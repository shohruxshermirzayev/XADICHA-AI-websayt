import "server-only";
import type { Locale } from "./config";
import uz, { type Dictionary } from "./dictionaries/uz";
import ru from "./dictionaries/ru";
import en from "./dictionaries/en";

const dictionaries: Record<Locale, Dictionary> = { uz, ru, en };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

export type { Dictionary };
