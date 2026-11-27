import type { Block } from "@/lib/content/docs";
import { Info } from "lucide-react";
import { Markdown } from "./markdown";
import { CodeBlock } from "./code-block";

export function DocBlocks({ blocks, copy, copied }: { blocks: Block[]; copy: string; copied: string }) {
  return (
    <div className="space-y-4">
      {blocks.map((b, i) => {
        if (typeof b === "string") return <Markdown key={i} source={b} />;
        if ("code" in b) return <CodeBlock key={i} code={b.code} copy={copy} copied={copied} />;
        if ("list" in b)
          return <Markdown key={i} source={b.list.map((x) => `- ${x}`).join("\n")} />;
        return (
          <div key={i} className="flex gap-3 rounded-xl border border-accent/30 bg-accent/10 p-4 text-sm">
            <Info aria-hidden className="mt-0.5 size-5 shrink-0 text-accent-text" />
            <Markdown source={b.note} />
          </div>
        );
      })}
    </div>
  );
}
