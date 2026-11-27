import { cn } from "@/lib/utils";
import type { FeatureStatus } from "@/lib/content/features";
import type { Dictionary } from "@/lib/i18n/dictionaries";

const style: Record<FeatureStatus, string> = {
  available: "border-success/35 bg-success/10 text-success",
  experimental: "border-warning/35 bg-warning/10 text-warning",
  planned: "border-line-strong bg-white/5 text-muted",
};

export function StatusBadge({ status, dict, className }: { status: FeatureStatus; dict: Dictionary; className?: string }) {
  const hint = dict.status[`${status}Hint` as const];
  return (
    <span
      title={hint}
      className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold", style[status], className)}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {dict.status[status]}
      <span className="sr-only">: {hint}</span>
    </span>
  );
}
