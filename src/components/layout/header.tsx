"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import { LanguageSwitcher } from "./language-switcher";
import type { Locale } from "@/lib/i18n/config";

export interface HeaderLabels {
  nav: { features: string; download: string; requirements: string; docs: string; pricing: string; support: string; login: string; account: string; home: string };
  menu: string;
  close: string;
  language: string;
}

const subscribeNoop = () => () => {};

export function Header({ locale, labels }: { locale: Locale; labels: HeaderLabels }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  // Sahifalar statik qoladi: sessiya borligini faqat brauzerda (Supabase cookie nomi bo'yicha) aniqlaymiz.
  // Bu faqat havola matnini tanlaydi — himoyalangan sahifalar serverda alohida tekshiriladi.
  const signedIn = useSyncExternalStore(
    subscribeNoop,
    () => /(?:^|; )sb-[^=]+-auth-token/.test(document.cookie),
    () => false,
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const links = [
    { href: `/${locale}/features`, label: labels.nav.features },
    { href: `/${locale}/download`, label: labels.nav.download },
    { href: `/${locale}/requirements`, label: labels.nav.requirements },
    { href: `/${locale}/docs`, label: labels.nav.docs },
    { href: `/${locale}/pricing`, label: labels.nav.pricing },
    { href: `/${locale}/support`, label: labels.nav.support },
  ];
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const accountHref = signedIn ? `/${locale}/account` : `/${locale}/login`;
  const accountLabel = signedIn ? labels.nav.account : labels.nav.login;

  return (
    <header className="glass-strong sticky top-0 z-50 border-x-0 border-t-0">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <Logo href={`/${locale}`} label={`XADICHA AI — ${labels.nav.home}`} />

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={isActive(l.href) ? "page" : undefined}
                  className={cn(
                    "rounded-full px-3.5 py-2 text-sm transition-colors",
                    isActive(l.href) ? "bg-white/8 text-fg" : "text-muted hover:text-fg",
                  )}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <LanguageSwitcher locale={locale} label={labels.language} />
          <Link
            href={accountHref}
            className="hidden h-9 items-center rounded-full border border-line px-4 text-sm text-fg transition-colors hover:bg-white/8 sm:inline-flex"
          >
            {accountLabel}
          </Link>
          <button
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-full text-fg hover:bg-white/8 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X aria-hidden className="size-5" /> : <Menu aria-hidden className="size-5" />}
            <span className="sr-only">{open ? labels.close : labels.menu}</span>
          </button>
        </div>
      </div>

      {open ? (
        <nav id="mobile-nav" aria-label="Mobile" className="border-t border-line lg:hidden">
          <ul className="mx-auto flex max-w-6xl flex-col gap-1 px-5 py-4">
            {[...links, { href: accountHref, label: accountLabel }].map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(l.href) ? "page" : undefined}
                  className={cn(
                    "block rounded-xl px-4 py-3 text-base",
                    isActive(l.href) ? "bg-white/8 text-fg" : "text-muted hover:bg-white/5 hover:text-fg",
                  )}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
