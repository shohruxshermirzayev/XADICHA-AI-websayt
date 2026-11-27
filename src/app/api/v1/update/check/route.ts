import { NextResponse, type NextRequest } from "next/server";
import { getReleases } from "@/lib/releases";
import { decideUpdate, parseUpdateQuery } from "@/lib/update";
import { rateLimit } from "@/lib/rate-limit";

export async function GET(request: NextRequest) {
  const ip = (request.headers.get("x-forwarded-for") ?? "").split(",")[0]?.trim() || "unknown";
  if (!rateLimit(`update:${ip}`, 60, 60_000).allowed)
    return NextResponse.json({ error: "rate_limited" }, { status: 429, headers: { "Retry-After": "60" } });

  const parsed = parseUpdateQuery(request.nextUrl.searchParams);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const result = await getReleases();
  if (result.status === "error") return NextResponse.json({ error: "upstream_unavailable" }, { status: 503 });

  return NextResponse.json(decideUpdate(result.releases, parsed.query), {
    headers: { "Cache-Control": "public, max-age=60, s-maxage=300, stale-while-revalidate=600" },
  });
}
