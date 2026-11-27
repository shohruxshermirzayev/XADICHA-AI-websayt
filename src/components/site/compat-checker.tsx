"use client";

import { useId, useState } from "react";
import { CheckCircle2, AlertTriangle, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { cpuOptionsFor, evaluateCompat, type AiMode, type Cpu, type Os, type Verdict } from "@/lib/compat";
import type { Dictionary } from "@/lib/i18n/dictionaries/uz";

const RAM = [4, 8, 12, 16, 18, 24, 32, 36, 48, 64];
const DISK = [2, 5, 10, 20, 50, 100];

const verdictStyle: Record<Verdict, string> = {
  ready: "border-success/40 bg-success/10",
  limited: "border-warning/40 bg-warning/10",
  "not-recommended": "border-danger/40 bg-danger/10",
  unsupported: "border-danger/40 bg-danger/10",
};

export function CompatChecker({ t }: { t: Dictionary["checker"] }) {
  const uid = useId();
  const [os, setOs] = useState<Os>("macos");
  const [cpu, setCpu] = useState<Cpu>("apple-silicon");
  const [ramGb, setRam] = useState(16);
  const [freeDiskGb, setDisk] = useState(20);
  const [nvidiaGpu, setGpu] = useState(false);
  const [aiMode, setMode] = useState<AiMode>("local");

  const cpuOptions = cpuOptionsFor(os);
  const effectiveCpu = cpuOptions.includes(cpu) ? cpu : cpuOptions[0]!;
  const result = evaluateCompat({ os, cpu: effectiveCpu, ramGb, freeDiskGb, nvidiaGpu, aiMode });

  const sel =
    "h-11 w-full rounded-xl border border-line bg-bg-2 px-3 text-sm text-fg hover:border-line-strong focus:border-accent focus:outline-none";
  const id = (s: string) => `${uid}-${s}`;

  return (
    <div className="glass grid gap-8 rounded-3xl p-6 sm:p-8 lg:grid-cols-[1fr_1fr]">
      <form className="grid gap-5 sm:grid-cols-2" onSubmit={(e) => e.preventDefault()} aria-describedby={id("lead")}>
        <p id={id("lead")} className="text-sm text-muted sm:col-span-2">
          {t.lead}
        </p>
        <div>
          <label htmlFor={id("os")} className="mb-1.5 block text-sm font-medium">{t.os}</label>
          <select id={id("os")} className={sel} value={os} onChange={(e) => setOs(e.target.value as Os)}>
            {(Object.keys(t.osOptions) as Os[]).map((o) => (
              <option key={o} value={o}>{t.osOptions[o]}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={id("cpu")} className="mb-1.5 block text-sm font-medium">{t.cpu}</label>
          <select id={id("cpu")} className={sel} value={effectiveCpu} onChange={(e) => setCpu(e.target.value as Cpu)} disabled={os === "other"}>
            {cpuOptions.map((c) => (
              <option key={c} value={c}>{t.cpuOptions[c]}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={id("ram")} className="mb-1.5 block text-sm font-medium">{t.ram}</label>
          <select id={id("ram")} className={sel} value={ramGb} onChange={(e) => setRam(Number(e.target.value))}>
            {RAM.map((r) => (
              <option key={r} value={r}>{r} {t.gb}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={id("disk")} className="mb-1.5 block text-sm font-medium">{t.disk}</label>
          <select id={id("disk")} className={sel} value={freeDiskGb} onChange={(e) => setDisk(Number(e.target.value))}>
            {DISK.map((r) => (
              <option key={r} value={r}>{r}+ {t.gb}</option>
            ))}
          </select>
        </div>
        <fieldset className="sm:col-span-2">
          <legend className="mb-1.5 text-sm font-medium">{t.mode}</legend>
          <div className="grid grid-cols-2 gap-2">
            {(["local", "cloud"] as const).map((m) => (
              <label
                key={m}
                className={cn(
                  "flex h-11 cursor-pointer items-center justify-center rounded-xl border text-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-cyan-text",
                  aiMode === m ? "border-accent bg-accent/20" : "border-line text-muted hover:text-fg",
                )}
              >
                <input type="radio" name={id("mode")} className="sr-only" checked={aiMode === m} onChange={() => setMode(m)} />
                {m === "local" ? t.modeLocal : t.modeCloud}
              </label>
            ))}
          </div>
        </fieldset>
        {os === "windows" ? (
          <label className="flex items-center gap-3 text-sm sm:col-span-2">
            <input type="checkbox" className="size-5 accent-[#6366f1]" checked={nvidiaGpu} onChange={(e) => setGpu(e.target.checked)} />
            {t.gpu}
          </label>
        ) : null}
      </form>

      <div role="status" aria-live="polite" className={cn("rounded-2xl border p-6", verdictStyle[result.verdict])}>
        <p className="text-xl font-semibold">{t.verdicts[result.verdict]}</p>
        <ul className="mt-5 space-y-3">
          {result.checks.map((c) => {
            const Icon = c.level === "ok" ? CheckCircle2 : c.level === "warn" ? AlertTriangle : XCircle;
            const color = c.level === "ok" ? "text-success" : c.level === "warn" ? "text-warning" : "text-danger";
            return (
              <li key={c.id} className="flex gap-3 text-sm">
                <Icon aria-hidden className={cn("mt-0.5 size-5 shrink-0", color)} />
                <span>{t.codes[c.code as keyof typeof t.codes] ?? c.code}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
