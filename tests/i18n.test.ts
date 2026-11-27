import { describe, expect, it } from "vitest";
import uz from "@/lib/i18n/dictionaries/uz";
import ru from "@/lib/i18n/dictionaries/ru";
import en from "@/lib/i18n/dictionaries/en";
import { negotiateLocale } from "@/lib/i18n/config";
import { docs } from "@/lib/content/docs";
import { features } from "@/lib/content/features";

function shape(o: unknown, prefix = ""): string[] {
  if (Array.isArray(o)) return [`${prefix}[${o.length}]`, ...o.flatMap((v, i) => shape(v, `${prefix}[${i}]`))];
  if (o && typeof o === "object") return Object.entries(o).flatMap(([k, v]) => shape(v, prefix ? `${prefix}.${k}` : k));
  return [prefix];
}
function leaves(o: unknown): string[] {
  if (typeof o === "string") return [o];
  if (Array.isArray(o)) return o.flatMap(leaves);
  if (o && typeof o === "object") return Object.values(o).flatMap(leaves);
  return [];
}

describe("dictionaries", () => {
  it("ru and en have the same keys and array lengths as uz", () => {
    expect(shape(ru)).toEqual(shape(uz));
    expect(shape(en)).toEqual(shape(uz));
  });
  it("no empty strings", () => {
    for (const d of [uz, ru, en]) expect(leaves(d).filter((s) => !s.trim())).toEqual([]);
  });
  it("checker has a message for every result code", () => {
    const codes = ["os.macos", "os.windows", "os.unsupported", "cpu.appleSilicon", "cpu.intelMacLocal", "cpu.intelMacCloud", "cpu.x64", "cpu.armWindows", "ram.okLocal", "ram.okCloud", "ram.lowLocalTryCloud", "ram.tooLow", "disk.ok", "disk.lowLocal", "disk.lowCloud", "gpu.nvidia", "gpu.cpuOnly", "gpu.appleGpu"];
    for (const d of [uz, ru, en]) for (const c of codes) expect(d.checker.codes).toHaveProperty([c]);
  });
});

describe("content", () => {
  it("every doc and feature is translated into all locales", () => {
    for (const d of docs) {
      for (const l of ["uz", "ru", "en"] as const) {
        expect(d.title[l]).toBeTruthy();
        for (const s of d.sections) expect(s.blocks[l].length).toBe(s.blocks.uz.length);
      }
      for (const r of d.related) expect(docs.some((x) => x.slug === r)).toBe(true);
    }
    for (const f of features) for (const l of ["uz", "ru", "en"] as const) expect(f.title[l] && f.body[l]).toBeTruthy();
  });
  it("doc slugs are unique", () => {
    expect(new Set(docs.map((d) => d.slug)).size).toBe(docs.length);
  });
});

describe("negotiateLocale", () => {
  it("picks best supported language", () => {
    expect(negotiateLocale("ru-RU,ru;q=0.9,en;q=0.8")).toBe("ru");
    expect(negotiateLocale("de-DE,en;q=0.5")).toBe("en");
    expect(negotiateLocale("fr")).toBe("uz");
    expect(negotiateLocale(null)).toBe("uz");
    expect(negotiateLocale("en;q=0.2,uz;q=0.9")).toBe("uz");
  });
});
