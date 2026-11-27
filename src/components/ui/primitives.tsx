import type { ComponentProps, ReactNode } from "react";
import { AlertTriangle, CheckCircle2, Info, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export function Container({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("mx-auto w-full max-w-6xl px-5 sm:px-8", className)} {...props} />;
}

export function Card({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("glass rounded-2xl p-6", className)} {...props} />;
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("text-xs font-semibold uppercase tracking-[0.18em] text-cyan-text", className)}>{children}</p>
  );
}

export function PageHeader({ title, lead, eyebrow }: { title: string; lead?: string; eyebrow?: string }) {
  return (
    <header className="relative pb-10 pt-16 sm:pt-24">
      <div aria-hidden className="bg-grid pointer-events-none absolute inset-0 -z-10" />
      {eyebrow ? <Eyebrow className="mb-4">{eyebrow}</Eyebrow> : null}
      <h1 className="text-4xl font-semibold sm:text-5xl">{title}</h1>
      {lead ? <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">{lead}</p> : null}
    </header>
  );
}

export function SectionTitle({ title, lead, id }: { title: string; lead?: string; id?: string }) {
  return (
    <div className="mb-10 max-w-2xl">
      <h2 id={id} className="text-3xl font-semibold sm:text-4xl">
        {title}
      </h2>
      {lead ? <p className="mt-4 text-lg leading-relaxed text-muted">{lead}</p> : null}
    </div>
  );
}

type Tone = "info" | "success" | "warning" | "danger";
const toneStyle: Record<Tone, string> = {
  info: "border-accent/30 bg-accent/10 text-fg",
  success: "border-success/30 bg-success/10 text-fg",
  warning: "border-warning/30 bg-warning/10 text-fg",
  danger: "border-danger/30 bg-danger/10 text-fg",
};
const toneIcon = { info: Info, success: CheckCircle2, warning: AlertTriangle, danger: XCircle };
const toneIconColor: Record<Tone, string> = {
  info: "text-accent-text",
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
};

export function Notice({
  tone = "info",
  title,
  children,
  className,
  role,
}: {
  tone?: Tone;
  title?: string;
  children?: ReactNode;
  className?: string;
  role?: "status" | "alert";
}) {
  const Icon = toneIcon[tone];
  return (
    <div role={role} className={cn("flex gap-3 rounded-xl border p-4 text-sm leading-relaxed", toneStyle[tone], className)}>
      <Icon aria-hidden className={cn("mt-0.5 size-5 shrink-0", toneIconColor[tone])} />
      <div>
        {title ? <p className="font-semibold">{title}</p> : null}
        {children ? <div className={cn(title && "mt-1", "text-muted")}>{children}</div> : null}
      </div>
    </div>
  );
}

export function Pill({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-0.5 text-xs font-medium text-muted",
        className,
      )}
      {...props}
    />
  );
}
