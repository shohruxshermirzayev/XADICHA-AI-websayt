import type { ReactNode } from "react";

/**
 * Kichik va xavfsiz Markdown renderer (reliz eslatmalari uchun).
 * HTML'ni hech qachon xom holda chiqarmaydi — faqat React elementlari.
 * Qo'llab-quvvatlanadi: #/##/### sarlavhalar, - / * / 1. ro'yxatlar, ``` kod, `inline`, **qalin**, [havola](https://…).
 */
function inline(text: string, keyBase: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\((https?:\/\/[^\s)]+)\))/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const tok = m[0];
    const key = `${keyBase}-${i++}`;
    if (tok.startsWith("`")) out.push(<code key={key}>{tok.slice(1, -1)}</code>);
    else if (tok.startsWith("**")) out.push(<strong key={key}>{tok.slice(2, -2)}</strong>);
    else {
      const label = tok.slice(1, tok.indexOf("]"));
      out.push(
        <a key={key} href={m[2]} target="_blank" rel="noopener noreferrer nofollow">
          {label}
        </a>,
      );
    }
    last = m.index + tok.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export interface MdSection {
  heading: string | null;
  lines: string[];
}

/** Matnni ## / ### sarlavhalari bo'yicha bo'limlarga ajratadi. */
export function splitSections(md: string): MdSection[] {
  const sections: MdSection[] = [{ heading: null, lines: [] }];
  let inCode = false;
  for (const line of md.replace(/\r\n/g, "\n").split("\n")) {
    if (line.trim().startsWith("```")) inCode = !inCode;
    const h = !inCode && /^#{1,3}\s+(.+)$/.exec(line.trim());
    if (h && h[1]) sections.push({ heading: h[1].trim(), lines: [] });
    else sections[sections.length - 1]!.lines.push(line);
  }
  return sections.filter((s) => s.heading || s.lines.some((l) => l.trim()));
}

export function Markdown({ source, className = "" }: { source: string; className?: string }) {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let para: string[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;
  let code: string[] | null = null;
  let k = 0;

  const flushPara = () => {
    if (para.length) blocks.push(<p key={`p${k++}`}>{inline(para.join(" "), `p${k}`)}</p>);
    para = [];
  };
  const flushList = () => {
    if (!list) return;
    const Tag = list.ordered ? "ol" : "ul";
    const key = `l${k++}`;
    blocks.push(
      <Tag key={key} className={list.ordered ? "list-decimal space-y-1.5 pl-5 text-muted" : "list-disc space-y-1.5 pl-5 text-muted"}>
        {list.items.map((it, i) => (
          <li key={i}>{inline(it, `${key}-${i}`)}</li>
        ))}
      </Tag>,
    );
    list = null;
  };

  for (const raw of lines) {
    const line = raw.trimEnd();
    if (code) {
      if (line.trim().startsWith("```")) {
        blocks.push(
          <pre key={`c${k++}`} className="overflow-x-auto rounded-xl border border-line bg-bg-2 p-4 font-mono text-sm">
            <code>{code.join("\n")}</code>
          </pre>,
        );
        code = null;
      } else code.push(raw);
      continue;
    }
    if (line.trim().startsWith("```")) {
      flushPara();
      flushList();
      code = [];
      continue;
    }
    const h = /^(#{1,3})\s+(.+)$/.exec(line.trim());
    if (h && h[2]) {
      flushPara();
      flushList();
      blocks.push(
        <h3 key={`h${k++}`} className="mt-6 text-base font-semibold text-fg">
          {inline(h[2], `h${k}`)}
        </h3>,
      );
      continue;
    }
    const li = /^\s*(?:([-*])|(\d+)\.)\s+(.+)$/.exec(line);
    if (li && li[3]) {
      flushPara();
      const ordered = !!li[2];
      if (!list || list.ordered !== ordered) {
        flushList();
        list = { ordered, items: [] };
      }
      list.items.push(li[3]);
      continue;
    }
    if (!line.trim()) {
      flushPara();
      flushList();
      continue;
    }
    flushList();
    para.push(line.trim());
  }
  flushPara();
  flushList();
  if (code) blocks.push(<pre key={`c${k++}`}><code>{(code as string[]).join("\n")}</code></pre>);

  return <div className={`prose-x space-y-3 ${className}`}>{blocks}</div>;
}
