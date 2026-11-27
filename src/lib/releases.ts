import "server-only";
import { site } from "@/lib/site";
import {
  type GitHubRelease,
  type Release,
  normalizeRelease,
  parseChecksumFile,
  publishedReleases,
  classifyAsset,
} from "@/lib/releases-core";

export const RELEASES_TAG = "desktop-releases";
const REVALIDATE_SECONDS = 600;

export type ReleasesResult =
  | { status: "ok"; releases: Release[]; fetchedAt: string }
  | { status: "empty"; releases: []; fetchedAt: string }
  | { status: "error"; releases: []; fetchedAt: string; message: string };

function headers(): HeadersInit {
  const h: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "xadicha-ai-website",
  };
  if (process.env.GITHUB_TOKEN) h.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  return h;
}

async function loadChecksums(release: GitHubRelease): Promise<Map<string, string> | undefined> {
  const file = release.assets.find((a) => classifyAsset(a.name).kind === "checksum" && a.size < 256_000);
  if (!file) return undefined;
  try {
    const res = await fetch(file.browser_download_url, {
      headers: { "User-Agent": "xadicha-ai-website" },
      next: { revalidate: REVALIDATE_SECONDS, tags: [RELEASES_TAG] },
    });
    if (!res.ok) return undefined;
    return parseChecksumFile(await res.text());
  } catch {
    return undefined;
  }
}

/** Desktop repozitoriyasidagi barcha e'lon qilingan relizlar (10 daqiqa kesh). */
export async function getReleases(): Promise<ReleasesResult> {
  const fetchedAt = new Date().toISOString();
  try {
    const api = (process.env.GITHUB_API_URL || "https://api.github.com").replace(/\/$/, "");
    const res = await fetch(`${api}/repos/${site.desktopRepo}/releases?per_page=30`, {
      headers: headers(),
      next: { revalidate: REVALIDATE_SECONDS, tags: [RELEASES_TAG] },
    });
    if (res.status === 404) return { status: "empty", releases: [], fetchedAt };
    if (!res.ok) return { status: "error", releases: [], fetchedAt, message: `GitHub API ${res.status}` };
    const raw = (await res.json()) as GitHubRelease[];
    const list = publishedReleases(Array.isArray(raw) ? raw : []);
    if (!list.length) return { status: "empty", releases: [], fetchedAt };
    const releases = await Promise.all(list.map(async (r) => normalizeRelease(r, await loadChecksums(r))));
    return { status: "ok", releases, fetchedAt };
  } catch (e) {
    return { status: "error", releases: [], fetchedAt, message: e instanceof Error ? e.message : "fetch failed" };
  }
}

export async function getLatestRelease(opts: { includePrerelease?: boolean } = {}) {
  const result = await getReleases();
  const latest = result.releases.find((r) => opts.includePrerelease || !r.prerelease) ?? null;
  return { result, latest };
}
