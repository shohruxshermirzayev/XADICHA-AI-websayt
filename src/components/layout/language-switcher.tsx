"use client";

import { usePathname, useRouter } from "next/navigation";
import { Globe } from "lucide-react";
import { locales, localeNames, type Locale } from "@/lib/i18n/config";

export function LanguageSwitcher({ locale, label }: { locale: Locale; label: string }) {
  const pathname = usePathname();
  const router = useRouter();

  function change(next: Locale) {
    const parts = pathname.split("/");
    parts[1] = next;
    document.cookie = `locale=${next}; path=/; max-age=31536000; samesite=lax`;
    router.push(parts.join("/") || `/${next}`);
  }

  return (
    <div className="relative flex items-center">
      <Globe aria-hidden className="pointer-events-none absolute left-3 size-4 text-muted" />
      <label htmlFor="lang-switch" className="sr-only">
        {label}
      </label>
      <select
        id="lang-switch"
        value={locale}
        onChange={(e) => change(e.target.value as Locale)}
        className="h-9 appearance-none rounded-full border border-line bg-transparent pl-9 pr-3 text-sm text-fg hover:bg-white/5"
      >
        {locales.map((l) => (
          <option key={l} value={l} className="bg-bg-2">
            {localeNames[l]}
          </option>
        ))}
      </select>
    </div>
  );
}
