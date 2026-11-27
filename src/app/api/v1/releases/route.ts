import { NextResponse } from "next/server";
import { getReleases } from "@/lib/releases";

export const revalidate = 600;

export async function GET() {
  const result = await getReleases();
  if (result.status === "error") return NextResponse.json({ status: "error", releases: [] }, { status: 503 });
  return NextResponse.json({ status: result.status, fetchedAt: result.fetchedAt, releases: result.releases });
}
