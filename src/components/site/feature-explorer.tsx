"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import type { FeatureStatus } from "@/lib/content/features";

export interface FeatureItem {
  id: string;
  status: FeatureStatus;
  title: string;
  body: string;
  platforms: string[];
}
export interface FeatureGroup {
  key: string;
  title: string;
  items: FeatureItem[];
}

const badge: Record<FeatureStatus, string> = {
  available: "border-success/35 bg-success/10 text-success",
  experimental: "border-warning/35 bg-warning/10 text-warning",
  planned: "border-line-strong bg-white/5 text-muted",
};

export function FeatureExplorer({
  groups,
  labels,
}: {
  groups: FeatureGroup[];
  labels: { all: string; legend: string; statuses: Record<FeatureStatus, string>; hints: Record<FeatureStatus, string> };
}) {
  const [filter, setFilter] = useState<FeatureStatus | "all">("all");
  const counts = useMemo(() => {
    const c = { all: 0, available: 0, experimental: 0, planned: 0 };
    for (const g of groups) for (const i of g.items) {
      c.all++;
      c[i.status]++;
    }
    return c;
  }, [groups]);

  const visible = groups
    .map((g) => ({ ...g, items: g.items.filter((i) => filter === "all" || i.status === filter) }))
    .filter((g) => g.items.length);

  const options: (FeatureStatus | "all")[] = ["all", "available", "experimental", "planned"];

  return (
    <div>
      <fieldset className="mb-6">
        <legend className="mb-3 text-sm font-medium text-muted">{labels.legend}</legend>
        <div className="flex flex-wrap gap-2">
          {options.map((o) => (
            <label
              key={o}
              className={cn(
                "cursor-pointer rounded-full border px-4 py-2 text-sm transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-cyan-text",
                filter === o ? "border-accent bg-accent/20 text-fg" : "border-line text-muted hover:text-fg",
              )}
            >
              <input
                type="radio"
                name="status-filter"
                value={o}
                checked={filter === o}
                onChange={() => setFilter(o)}
                className="sr-only"
              />
              {o === "all" ? labels.all : labels.statuses[o]} <span className="text-muted">({counts[o]})</span>
            </label>
          ))}
        </div>
      </fieldset>
      <dl className="mb-14 grid gap-3 text-sm sm:grid-cols-3">
        {(["available", "experimental", "planned"] as const).map((s) => (
          <div key={s} className="rounded-xl border border-line p-4">
            <dt>
              <span className={cn("inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold", badge[s])}>
                {labels.statuses[s]}
              </span>
            </dt>
            <dd className="mt-2 text-muted">{labels.hints[s]}</dd>
          </div>
        ))}
      </dl>

      <div className="space-y-16" aria-live="polite">
        {visible.map((g) => (
          <section key={g.key} aria-labelledby={`cat-${g.key}`}>
            <h2 id={`cat-${g.key}`} className="text-2xl font-semibold">
              {g.title}
            </h2>
            <ul className="mt-6 grid gap-4 md:grid-cols-2">
              {g.items.map((f) => (
                <li key={f.id} className="glass rounded-2xl p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <h3 className="text-lg font-semibold">{f.title}</h3>
                    <span className={cn("inline-flex shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold", badge[f.status])}>
                      {labels.statuses[f.status]}
                    </span>
                  </div>
                  <p className="mt-3 leading-relaxed text-muted">{f.body}</p>
                  <p className="mt-4 text-xs text-muted">{f.platforms.join(" · ")}</p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
