import { describe, expect, it } from "vitest";
import { decideUpdate, parseUpdateQuery } from "@/lib/update";
import { normalizeRelease, type GitHubRelease } from "@/lib/releases-core";

const SHA = "a".repeat(64);
function gh(tag: string, opts: { pre?: boolean; digest?: boolean; date?: string } = {}): GitHubRelease {
  return {
    id: Number(tag.replace(/\D/g, "")),
    tag_name: tag,
    name: tag,
    body: "",
    draft: false,
    prerelease: !!opts.pre,
    published_at: opts.date ?? "2026-12-01T00:00:00Z",
    html_url: `https://github.com/x/y/releases/tag/${tag}`,
    assets: [
      {
        id: 100 + Number(tag.replace(/\D/g, "")),
        name: `XADICHA-${tag}-macos-arm64.dmg`,
        size: 10,
        browser_download_url: "https://github.com/x/y/a.dmg",
        digest: opts.digest === false ? null : `sha256:${SHA}`,
      },
    ],
  };
}
const q = (s: string) => {
  const r = parseUpdateQuery(new URLSearchParams(s));
  if (!r.ok) throw new Error(r.error);
  return r.query;
};

describe("parseUpdateQuery", () => {
  it("validates input", () => {
    expect(parseUpdateQuery(new URLSearchParams("version=abc&platform=macos&arch=arm64"))).toEqual({ ok: false, error: "invalid_version" });
    expect(parseUpdateQuery(new URLSearchParams("version=1.0.0&platform=linux&arch=arm64"))).toEqual({ ok: false, error: "invalid_platform" });
    expect(parseUpdateQuery(new URLSearchParams("version=1.0.0&platform=macos&arch=ia32"))).toEqual({ ok: false, error: "invalid_arch" });
    expect(parseUpdateQuery(new URLSearchParams("version=1.0.0&platform=macos&arch=arm64")).ok).toBe(true);
  });
});

describe("decideUpdate", () => {
  const releases = [gh("v0.3.0-beta.1", { pre: true }), gh("v0.2.0")].map((r) => normalizeRelease(r));

  it("offers newer stable with checksum", () => {
    const r = decideUpdate(releases, q("version=0.1.0&platform=macos&arch=arm64"));
    expect(r).toMatchObject({ updateAvailable: true, installable: true, reason: null });
    expect(r.latest?.version).toBe("0.2.0");
    expect(r.latest?.asset?.sha256).toBe(SHA);
  });
  it("ignores pre-releases on stable channel, includes them on beta", () => {
    expect(decideUpdate(releases, q("version=0.2.0&platform=macos&arch=arm64")).reason).toBe("up_to_date");
    expect(decideUpdate(releases, q("version=0.2.0&platform=macos&arch=arm64&channel=beta")).latest?.version).toBe("0.3.0-beta.1");
  });
  it("is not installable without checksum or platform asset", () => {
    const noSum = [normalizeRelease(gh("v0.2.0", { digest: false }))];
    expect(decideUpdate(noSum, q("version=0.1.0&platform=macos&arch=arm64"))).toMatchObject({ updateAvailable: true, installable: false, reason: "missing_checksum" });
    expect(decideUpdate(releases, q("version=0.1.0&platform=windows&arch=x64"))).toMatchObject({ installable: false, reason: "no_asset_for_platform" });
  });
  it("handles no releases", () => {
    expect(decideUpdate([], q("version=0.1.0&platform=macos&arch=arm64"))).toMatchObject({ updateAvailable: false, reason: "no_release", latest: null });
  });
});
