import { describe, expect, it, beforeEach } from "vitest";
import { safeNextPath } from "@/lib/safe-redirect";
import { looksLikeBot, ticketSchema } from "@/lib/validation";
import { rateLimit, resetRateLimits } from "@/lib/rate-limit";
import { searchDocs } from "@/lib/content/docs";

describe("safeNextPath", () => {
  it.each([
    ["/uz/account", "/uz/account"],
    ["/ru/account/support", "/ru/account/support"],
    ["https://evil.com", "/uz"],
    ["//evil.com", "/uz"],
    ["/\\evil.com", "/uz"],
    ["/de/account", "/uz"],
    ["/uz/x\r\nSet-Cookie: a=b", "/uz"],
    [null, "/uz"],
  ])("%s → %s", (input, expected) => expect(safeNextPath(input as string | null, "/uz")).toBe(expected));
});

describe("looksLikeBot", () => {
  const form = (o: Record<string, string>) => {
    const f = new FormData();
    for (const [k, v] of Object.entries(o)) f.set(k, v);
    return f;
  };
  const now = 1_000_000_000;
  it("honeypot and timing", () => {
    expect(looksLikeBot(form({ website: "", startedAt: String(now - 10_000) }), now)).toBe(false);
    expect(looksLikeBot(form({ website: "spam", startedAt: String(now - 10_000) }), now)).toBe(true);
    expect(looksLikeBot(form({ website: "", startedAt: String(now - 500) }), now)).toBe(true);
    expect(looksLikeBot(form({ website: "" }), now)).toBe(true);
  });
});

describe("ticketSchema", () => {
  const ok = { type: "bug", name: "Ali", email: "Ali@Example.com ", subject: "Mic", message: "Mikrofon ishlamayapti", platform: "macos", appVersion: "0.1.0" };
  it("accepts and normalises valid input", () => {
    const r = ticketSchema.parse(ok);
    expect(r.email).toBe("ali@example.com");
  });
  it("rejects invalid input", () => {
    expect(ticketSchema.safeParse({ ...ok, email: "nope" }).success).toBe(false);
    expect(ticketSchema.safeParse({ ...ok, message: "short" }).success).toBe(false);
    expect(ticketSchema.safeParse({ ...ok, type: "hack" }).success).toBe(false);
    expect(ticketSchema.safeParse({ ...ok, appVersion: "<script>" }).success).toBe(false);
    expect(ticketSchema.safeParse({ ...ok, message: "x".repeat(5001) }).success).toBe(false);
  });
});

describe("rateLimit", () => {
  beforeEach(() => resetRateLimits());
  it("blocks after limit within window and recovers", () => {
    const t = 0;
    for (let i = 0; i < 3; i++) expect(rateLimit("k", 3, 1000, t + i).allowed).toBe(true);
    expect(rateLimit("k", 3, 1000, t + 10).allowed).toBe(false);
    expect(rateLimit("k", 3, 1000, t + 2000).allowed).toBe(true);
  });
});

describe("searchDocs", () => {
  it("finds relevant articles per locale", () => {
    expect(searchDocs("mikrofon", "uz")[0]?.slug).toBe("microphone");
    expect(searchDocs("Ollama", "en")[0]?.slug).toBe("local-models");
    expect(searchDocs("офлайн", "ru").some((r) => r.slug === "offline-mode")).toBe(true);
    expect(searchDocs("a", "uz")).toEqual([]);
  });
});
