import { describe, expect, it } from "vitest";
import {
  categorizeHeading,
  classifyAsset,
  digestToSha256,
  normalizeRelease,
  parseChecksumFile,
  pickAsset,
  publishedReleases,
  type GitHubRelease,
} from "@/lib/releases-core";

const SHA = "a".repeat(64);
const SHA2 = "b".repeat(64);

function rel(over: Partial<GitHubRelease> = {}): GitHubRelease {
  return {
    id: 1,
    tag_name: "v0.2.0",
    name: "XADICHA 0.2.0",
    body: "## Yangi imkoniyatlar\n- Ovoz",
    draft: false,
    prerelease: false,
    published_at: "2026-12-01T10:00:00Z",
    html_url: "https://github.com/x/y/releases/tag/v0.2.0",
    assets: [
      { id: 11, name: "XADICHA-AI-0.2.0-macos-arm64.dmg", size: 1000, browser_download_url: "https://github.com/x/y/a.dmg", digest: `sha256:${SHA}` },
      { id: 12, name: "XADICHA-AI-0.2.0-windows-x64-setup.exe", size: 2000, browser_download_url: "https://github.com/x/y/b.exe" },
      { id: 13, name: "SHA256SUMS.txt", size: 200, browser_download_url: "https://github.com/x/y/SHA256SUMS.txt" },
      { id: 14, name: "XADICHA-AI-0.2.0-macos-arm64.dmg.sig", size: 64, browser_download_url: "https://github.com/x/y/a.sig" },
    ],
    ...over,
  };
}

describe("classifyAsset", () => {
  it.each([
    ["XADICHA-AI-0.2.0-macos-arm64.dmg", "macos", "arm64", "installer"],
    ["XADICHA_AI_0.2.0_aarch64.dmg", "macos", "arm64", "installer"],
    ["XADICHA-AI-0.2.0-mac-x64.dmg", "macos", "x64", "installer"],
    ["XADICHA-AI-0.2.0-universal.dmg", "macos", "universal", "installer"],
    ["XADICHA-AI-Setup-0.2.0-x64.exe", "windows", "x64", "installer"],
    ["XADICHA-AI-0.2.0-win64.msi", "windows", "x64", "installer"],
    ["XADICHA-AI-0.2.0-windows-x64.zip", "windows", "x64", "archive"],
    ["SHA256SUMS.txt", "unknown", "unknown", "checksum"],
    ["a.dmg.sig", "unknown", "unknown", "signature"],
    ["latest.json", "unknown", "unknown", "manifest"],
  ])("%s", (name, platform, arch, kind) => {
    expect(classifyAsset(name)).toEqual({ platform, arch, kind });
  });
});

describe("checksums", () => {
  it("parses both common formats", () => {
    const m = parseChecksumFile(`${SHA}  a.dmg\n${SHA2} *b.exe\nSHA256 (c.zip) = ${"C".repeat(64)}\ngarbage line\n`);
    expect(m.get("a.dmg")).toBe(SHA);
    expect(m.get("b.exe")).toBe(SHA2);
    expect(m.get("c.zip")).toBe("c".repeat(64));
    expect(m.size).toBe(3);
  });
  it("reads GitHub digest", () => {
    expect(digestToSha256(`sha256:${SHA}`)).toBe(SHA);
    expect(digestToSha256("sha1:abc")).toBeNull();
    expect(digestToSha256(null)).toBeNull();
  });
});

describe("normalizeRelease", () => {
  it("prefers GitHub digest, falls back to checksum file", () => {
    const r = normalizeRelease(rel(), new Map([["XADICHA-AI-0.2.0-windows-x64-setup.exe", SHA2]]));
    expect(r.version).toBe("0.2.0");
    expect(r.assets.find((a) => a.id === 11)?.sha256).toBe(SHA);
    expect(r.assets.find((a) => a.id === 12)?.sha256).toBe(SHA2);
    expect(r.signatureAssets).toEqual(["XADICHA-AI-0.2.0-macos-arm64.dmg.sig"]);
  });
  it("picks platform assets", () => {
    const r = normalizeRelease(rel());
    expect(pickAsset(r, "macos", "arm64")?.id).toBe(11);
    expect(pickAsset(r, "windows", "x64")?.id).toBe(12);
    expect(pickAsset(r, "macos", "x64")).toBeNull(); // arm64 fayli Intel uchun berilmaydi
  });
  it("filters drafts and sorts newest first", () => {
    const list = publishedReleases([
      rel({ id: 1, published_at: "2026-01-01T00:00:00Z" }),
      rel({ id: 2, draft: true }),
      rel({ id: 3, published_at: "2026-03-01T00:00:00Z" }),
      rel({ id: 4, published_at: null }),
    ]);
    expect(list.map((r) => r.id)).toEqual([3, 1]);
  });
});

describe("categorizeHeading", () => {
  it.each([
    ["Yangi imkoniyatlar", "features"],
    ["New features", "features"],
    ["Bug fixes", "fixes"],
    ["Xatolar tuzatildi", "fixes"],
    ["Исправления", "fixes"],
    ["Security", "security"],
    ["Improvements", "improvements"],
    ["Compatibility", "compatibility"],
    ["Misc", "other"],
  ])("%s → %s", (h, cat) => expect(categorizeHeading(h)).toBe(cat));
});
