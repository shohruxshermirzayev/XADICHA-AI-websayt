import { CopyButton } from "./copy-button";

export function CodeBlock({ code, copy, copied, label }: { code: string; copy: string; copied: string; label?: string }) {
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-bg-2">
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2">
        <span className="text-xs text-muted">{label ?? "shell"}</span>
        <CopyButton value={code} label={copy} copiedLabel={copied} />
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-sm leading-relaxed text-fg">
        <code>{code}</code>
      </pre>
    </div>
  );
}
