import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { timingSafeEqual } from "node:crypto";
import { RELEASES_TAG } from "@/lib/releases";
import { locales } from "@/lib/i18n/config";

function authorized(header: string | null): boolean {
  const secret = process.env.REVALIDATE_SECRET ?? "";
  if (secret.length < 24 || !header?.startsWith("Bearer ")) return false;
  const a = Buffer.from(header.slice(7));
  const b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Desktop reliz workflow'i chaqiradi: yangi reliz darhol saytda ko'rinadi. */
export async function POST(request: NextRequest) {
  if (!authorized(request.headers.get("authorization"))) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  revalidateTag(RELEASES_TAG, { expire: 0 });
  for (const l of locales) {
    for (const p of ["", "/download", "/releases"]) revalidatePath(`/${l}${p}`);
  }
  return NextResponse.json({ revalidated: true, at: new Date().toISOString() });
}
