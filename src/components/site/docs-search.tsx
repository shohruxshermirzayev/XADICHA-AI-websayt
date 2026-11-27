"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { searchDocs, type DocArticle } from "@/lib/content/docs";
import type { Locale } from "@/lib/i18n/config";

export function DocsSearch({
  locale,
  docs,
  labels,
}: {
  locale: Locale;
  docs: DocArticle[];
  labels: { search: string; placeholder: string; noResults: string };
}) {
  const [q, setQ] = useState("");
  const results = useMemo(() => searchDocs(q, locale, docs), [q, locale, docs]);

  return (
    <div role="search" className="relative">
      <label htmlFor="docs-q" className="sr-only">
        {labels.search}
      </label>
      <Search aria-hidden className="pointer-events-none absolute left-4 top-3.5 size-5 text-muted" />
      <input
        id="docs-q"
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={labels.placeholder}
        autoComplete="off"
        className="h-12 w-full rounded-2xl border border-line bg-bg-2/80 pl-12 pr-4 text-base text-fg placeholder:text-muted/70 focus:border-accent focus:outline-none"
        aria-controls="docs-results"
      />
      <div id="docs-results" aria-live="polite">
        {q.trim().length > 1 ? (
          results.length ? (
            <ul className="glass-strong mt-2 divide-y divide-line overflow-hidden rounded-2xl">
              {results.slice(0, 8).map((r) => (
                <li key={r.slug}>
                  <Link href={`/${locale}/docs/${r.slug}`} className="block px-5 py-3 hover:bg-white/5">
                    <span className="font-medium">{r.title}</span>
                    <span className="mt-0.5 block text-sm text-muted">{r.summary}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-muted">{labels.noResults}</p>
          )
        ) : null}
      </div>
    </div>
  );
}
