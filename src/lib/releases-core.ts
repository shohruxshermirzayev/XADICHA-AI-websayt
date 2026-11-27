/**
 * GitHub Releases metama'lumotini sof (pure) tahlil qilish.
 * Tarmoqqa bog'liq emas — testlar shu faylni bevosita sinaydi.
 */

export type Platform = "macos" | "windows" | "linux" | "unknown";
export type Arch = "arm64" | "x64" | "universal" | "unknown";
export type AssetKind = "installer" | "archive" | "checksum" | "signature" | "manifest" | "other";

export interface GitHubAsset {
  id: number;
  name: string;
  size: number;
  browser_download_url: string;
  content_type?: string;
  download_count?: number;
  digest?: string | null;
  updated_at?: string;
}

export interface GitHubRelease {
  id: number;
  tag_name: string;
  name: string | null;
  body: string | null;
  draft: boolean;
  prerelease: boolean;
  published_at: string | null;
  html_url: string;
  assets: GitHubAsset[];
}

export interface ReleaseAsset {
  id: number;
  name: string;
  size: number;
  url: string;
  platform: Platform;
  arch: Arch;
  kind: AssetKind;
  sha256: string | null;
  downloadCount: number;
}

export interface Release {
  id: number;
  version: string;
  tag: string;
  title: string;
  notes: string;
  prerelease: boolean;
  publishedAt: string | null;
  htmlUrl: string;
  assets: ReleaseAsset[];
  signatureAssets: string[];
}

export function classifyAsset(name: string): { platform: Platform; arch: Arch; kind: AssetKind } {
  const n = name.toLowerCase();

  let kind: AssetKind = "other";
  if (/(sha256sums|checksums)(\.txt)?$|\.sha256$/.test(n)) kind = "checksum";
  else if (/\.(sig|asc|minisig)$/.test(n)) kind = "signature";
  else if (/(^|[-_.])latest(-mac|-win)?\.(json|ya?ml)$|update(-manifest)?\.json$/.test(n)) kind = "manifest";
  else if (/\.(dmg|pkg|exe|msi|msix|appimage|deb|rpm)$/.test(n)) kind = "installer";
  else if (/\.(zip|tar\.gz|tgz)$/.test(n)) kind = "archive";

  let platform: Platform = "unknown";
  if (/\.(dmg|pkg)$/.test(n) || /(mac|macos|darwin|osx)/.test(n)) platform = "macos";
  else if (/\.(exe|msi|msix)$/.test(n) || /(win|windows)/.test(n)) platform = "windows";
  else if (/\.(appimage|deb|rpm)$/.test(n) || /linux/.test(n)) platform = "linux";

  let arch: Arch = "unknown";
  if (/universal/.test(n)) arch = "universal";
  else if (/(arm64|aarch64|apple-?silicon)/.test(n)) arch = "arm64";
  else if (/(x64|x86_64|amd64|intel|win64)/.test(n)) arch = "x64";

  return { platform, arch, kind };
}

/** "abc123  file.dmg" yoki "SHA256 (file.dmg) = abc123" formatlarini o'qiydi. */
export function parseChecksumFile(text: string): Map<string, string> {
  const map = new Map<string, string>();
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    let m = /^([a-fA-F0-9]{64})\s+\*?(.+)$/.exec(line);
    if (m && m[1] && m[2]) {
      map.set(m[2].trim(), m[1].toLowerCase());
      continue;
    }
    m = /^SHA256\s*\((.+)\)\s*=\s*([a-fA-F0-9]{64})$/i.exec(line);
    if (m && m[1] && m[2]) map.set(m[1].trim(), m[2].toLowerCase());
  }
  return map;
}

export function digestToSha256(digest: string | null | undefined): string | null {
  if (!digest) return null;
  const m = /^sha256:([a-fA-F0-9]{64})$/.exec(digest.trim());
  return m && m[1] ? m[1].toLowerCase() : null;
}

export function normalizeRelease(r: GitHubRelease, checksums?: Map<string, string>): Release {
  const assets: ReleaseAsset[] = r.assets.map((a) => {
    const c = classifyAsset(a.name);
    return {
      id: a.id,
      name: a.name,
      size: a.size,
      url: a.browser_download_url,
      ...c,
      sha256: digestToSha256(a.digest) ?? checksums?.get(a.name) ?? null,
      downloadCount: a.download_count ?? 0,
    };
  });
  return {
    id: r.id,
    version: r.tag_name.replace(/^v/i, ""),
    tag: r.tag_name,
    title: r.name?.trim() || r.tag_name,
    notes: r.body ?? "",
    prerelease: r.prerelease,
    publishedAt: r.published_at,
    htmlUrl: r.html_url,
    assets,
    signatureAssets: assets.filter((a) => a.kind === "signature").map((a) => a.name),
  };
}

/** Faqat e'lon qilingan (draft emas) relizlar, yangisi birinchi. */
export function publishedReleases(list: GitHubRelease[]): GitHubRelease[] {
  return list
    .filter((r) => !r.draft && r.published_at)
    .sort((a, b) => Date.parse(b.published_at ?? "") - Date.parse(a.published_at ?? ""));
}

export function downloadableAssets(release: Release): ReleaseAsset[] {
  return release.assets.filter((a) => a.kind === "installer" || a.kind === "archive");
}

export function pickAsset(release: Release, platform: Platform, arch: Arch): ReleaseAsset | null {
  const candidates = downloadableAssets(release).filter((a) => a.platform === platform);
  const rank = (a: ReleaseAsset) =>
    (a.arch === arch ? 0 : a.arch === "universal" ? 1 : a.arch === "unknown" ? 2 : 9) +
    (a.kind === "installer" ? 0 : 0.5);
  const sorted = candidates.filter((a) => rank(a) < 9).sort((a, b) => rank(a) - rank(b));
  return sorted[0] ?? null;
}

/** Markdown reliz eslatmasini sarlavhalar bo'yicha bo'limlarga ajratadi. */
export type NoteCategory = "features" | "improvements" | "fixes" | "security" | "compatibility" | "other";

const CATEGORY_PATTERNS: [NoteCategory, RegExp][] = [
  ["security", /(security|xavfsizlik|безопасн)/i],
  ["fixes", /(fix|bug|tuzatish|xato|исправ|ошиб)/i],
  ["improvements", /(improve|enhanc|yaxshilan|улучш)/i],
  ["features", /(feature|new|added|yangi|imkoniyat|нов|функц)/i],
  ["compatibility", /(compat|moslik|platform|совмест|требован)/i],
];

export function categorizeHeading(heading: string): NoteCategory {
  for (const [cat, re] of CATEGORY_PATTERNS) if (re.test(heading)) return cat;
  return "other";
}
