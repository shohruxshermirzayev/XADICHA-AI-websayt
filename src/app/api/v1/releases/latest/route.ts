import { NextResponse, type NextRequest } from "next/server";
import { getReleases } from "@/lib/releases";

export async function GET(request: NextRequest) {
  const includePre = request.nextUrl.searchParams.get("channel") === "beta";
  const result = await getReleases();
  if (result.status === "error") return NextResponse.json({ error: "upstream_unavailable" }, { status: 503 });
  const latest = result.releases.find((r) => includePre || !r.prerelease) ?? null;
  if (!latest) return NextResponse.json({ error: "no_release" }, { status: 404 });
  return NextResponse.json(latest, { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } });
}
