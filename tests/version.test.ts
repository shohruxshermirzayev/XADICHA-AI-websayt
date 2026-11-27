import { describe, expect, it } from "vitest";
import { compareVersions, isNewer, parseVersion } from "@/lib/version";

describe("version", () => {
  it("parses with and without v prefix", () => {
    expect(parseVersion("v1.2.3")).toEqual({ major: 1, minor: 2, patch: 3, prerelease: [] });
    expect(parseVersion("1.2")).toEqual({ major: 1, minor: 2, patch: 0, prerelease: [] });
    expect(parseVersion("1.0.0-beta.2")?.prerelease).toEqual(["beta", "2"]);
    expect(parseVersion("latest")).toBeNull();
    expect(parseVersion("1.2.3.4")).toBeNull();
  });
  it("orders versions per semver", () => {
    const ordered = ["0.9.0", "1.0.0-alpha", "1.0.0-alpha.1", "1.0.0-beta", "1.0.0-beta.2", "1.0.0-beta.11", "1.0.0-rc.1", "1.0.0", "1.0.1", "1.10.0", "2.0.0"];
    for (let i = 0; i < ordered.length - 1; i++) {
      expect(compareVersions(ordered[i]!, ordered[i + 1]!)).toBe(-1);
      expect(compareVersions(ordered[i + 1]!, ordered[i]!)).toBe(1);
    }
    expect(compareVersions("v1.0.0", "1.0.0")).toBe(0);
  });
  it("isNewer", () => {
    expect(isNewer("0.2.0", "0.1.9")).toBe(true);
    expect(isNewer("0.1.0", "0.1.0")).toBe(false);
    expect(() => compareVersions("x", "1.0.0")).toThrow();
  });
});
