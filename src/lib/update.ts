import { isNewer, parseVersion } from "@/lib/version";
import { pickAsset, type Arch, type Platform, type Release } from "@/lib/releases-core";

export const UPDATE_SCHEMA_VERSION = 1;

export interface UpdateQuery {
  version: string;
  platform: Extract<Platform, "macos" | "windows">;
  arch: Extract<Arch, "arm64" | "x64">;
  channel: "stable" | "beta";
}

export type ParseResult = { ok: true; query: UpdateQuery } | { ok: false; error: string };

export function parseUpdateQuery(params: URLSearchParams): ParseResult {
  const version = (params.get("version") ?? "").trim();
  const platform = params.get("platform");
  const arch = params.get("arch");
  const channel = params.get("channel") ?? "stable";
  if (!parseVersion(version)) return { ok: false, error: "invalid_version" };
  if (platform !== "macos" && platform !== "windows") return { ok: false, error: "invalid_platform" };
  if (arch !== "arm64" && arch !== "x64") return { ok: false, error: "invalid_arch" };
  if (channel !== "stable" && channel !== "beta") return { ok: false, error: "invalid_channel" };
  return { ok: true, query: { version, platform, arch, channel } };
}

export interface UpdateResponse {
  schema: number;
  updateAvailable: boolean;
  installable: boolean;
  reason: null | "up_to_date" | "no_release" | "no_asset_for_platform" | "missing_checksum";
  current: string;
  latest: null | {
    version: string;
    publishedAt: string | null;
    prerelease: boolean;
    notes: string;
    notesUrl: string;
    asset: null | { id: number; name: string; size: number; url: string; sha256: string | null; signatureUrl: string | null };
  };
}

/**
 * Yangilanish qarori. Muhim: desktop ilova faylni yuklab olgach SHA-256 (va imzo mavjud bo'lsa — imzo)
 * tekshiruvidan o'tmaguncha HECH QACHON ishga tushirmasligi kerak. Checksum yo'q bo'lsa installable=false.
 */
export function decideUpdate(releases: Release[], q: UpdateQuery): UpdateResponse {
  const pool = releases.filter((r) => (q.channel === "beta" ? true : !r.prerelease) && parseVersion(r.version));
  const latest = pool[0] ?? null;
  const base = { schema: UPDATE_SCHEMA_VERSION, current: q.version };
  if (!latest) return { ...base, updateAvailable: false, installable: false, reason: "no_release", latest: null };

  const asset = pickAsset(latest, q.platform, q.arch);
  const sig = asset ? latest.assets.find((a) => a.kind === "signature" && a.name.startsWith(asset.name)) : undefined;
  const latestView: UpdateResponse["latest"] = {
    version: latest.version,
    publishedAt: latest.publishedAt,
    prerelease: latest.prerelease,
    notes: latest.notes,
    notesUrl: latest.htmlUrl,
    asset: asset
      ? { id: asset.id, name: asset.name, size: asset.size, url: asset.url, sha256: asset.sha256, signatureUrl: sig?.url ?? null }
      : null,
  };

  if (!isNewer(latest.version, q.version))
    return { ...base, updateAvailable: false, installable: false, reason: "up_to_date", latest: latestView };
  if (!asset) return { ...base, updateAvailable: true, installable: false, reason: "no_asset_for_platform", latest: latestView };
  if (!asset.sha256) return { ...base, updateAvailable: true, installable: false, reason: "missing_checksum", latest: latestView };
  return { ...base, updateAvailable: true, installable: true, reason: null, latest: latestView };
}
