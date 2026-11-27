"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Check, Mic, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Bitta buyruq oqimining tasviri (skrinshot emas). Bosqichlar desktop ilovadagi haqiqiy
 * tezkor yo'lga mos: STT → til/niyat → modelsiz bajarish → natija.
 */
const MQ = "(prefers-reduced-motion: reduce)";
function subscribeMotion(cb: () => void) {
  const m = window.matchMedia(MQ);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
}
function getMotion() {
  return window.matchMedia(MQ).matches;
}

export function CommandDemo({
  title,
  caption,
  command,
  steps,
  replay,
  illustration,
}: {
  title: string;
  caption: string;
  command: string;
  steps: string[];
  replay: string;
  illustration: string;
}) {
  const [progress, setProgress] = useState(0);
  const [run, setRun] = useState(0);
  const reduce = useSyncExternalStore(subscribeMotion, getMotion, () => false);
  const shown = reduce ? steps.length : progress;

  useEffect(() => {
    if (reduce) return;
    const timers = steps.map((_, i) => window.setTimeout(() => setProgress(i + 1), 700 + i * 650));
    return () => timers.forEach(clearTimeout);
  }, [run, steps, reduce]);

  return (
    <figure className="glass rounded-3xl p-6 sm:p-8" aria-labelledby="demo-title">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted">{illustration}</p>
          <h2 id="demo-title" className="mt-2 text-xl font-semibold">
            {title}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => {
            setProgress(0);
            setRun((r) => r + 1);
          }}
          className="inline-flex h-9 items-center gap-2 rounded-full border border-line px-3 text-sm text-muted hover:bg-white/5 hover:text-fg"
        >
          <RotateCcw aria-hidden className="size-4" />
          {replay}
        </button>
      </div>

      <div className="mt-6 flex items-center gap-3 rounded-2xl border border-line bg-bg-2/70 p-4">
        <span className="relative flex size-10 shrink-0 items-center justify-center rounded-full bg-cyan/15 text-cyan-text">
          <Mic aria-hidden className="size-5" />
          <span className={cn("absolute inset-0 rounded-full border border-cyan/40", shown === 0 && "animate-ping")} />
        </span>
        <p className="text-lg font-medium">{command}</p>
      </div>

      <ol className="mt-5 space-y-2" aria-live="polite">
        {steps.map((s, i) => {
          const done = i < shown;
          return (
            <li
              key={s}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all duration-500",
                done ? "bg-white/5 text-fg opacity-100" : "translate-y-1 opacity-0",
              )}
              aria-hidden={!done}
            >
              <span
                className={cn(
                  "flex size-6 shrink-0 items-center justify-center rounded-full",
                  i === steps.length - 1 ? "bg-success/20 text-success" : "bg-accent/20 text-accent-text",
                )}
              >
                <Check aria-hidden className="size-3.5" />
              </span>
              {s}
            </li>
          );
        })}
      </ol>
      <figcaption className="mt-6 text-sm leading-relaxed text-muted">{caption}</figcaption>
    </figure>
  );
}
