import { NextResponse, type NextRequest } from "next/server";
import { getReleases } from "@/lib/releases";
import { getSession } from "@/lib/auth";

/**
 * Yuklab olish havolasi: faqat desktop repozitoriyasi relizlaridagi fayl ID'siga ruxsat beriladi
 * (ochiq redirect yo'q). Kirgan foydalanuvchi uchun yuklab olish tarixi yoziladi.
 */
export async function GET(_req: NextRequest, ctx: RouteContext<"/api/download/[assetId]">) {
  const { assetId } = await ctx.params;
  const id = Number(assetId);
  if (!Number.isSafeInteger(id) || id <= 0) return NextResponse.json({ error: "invalid_asset" }, { status: 400 });

  const result = await getReleases();
  for (const rel of result.releases) {
    const asset = rel.assets.find((a) => a.id === id);
    if (!asset) continue;
    if (!asset.url.startsWith("https://github.com/")) break;
    try {
      const session = await getSession();
      if (session) {
        await session.supabase.from("download_events").insert({
          user_id: session.user.id,
          release_version: rel.version,
          asset_name: asset.name,
          platform: asset.platform,
          arch: asset.arch,
        });
      }
    } catch {
      // Tarix yozilmasa ham yuklab olish to'xtamaydi.
    }
    return NextResponse.redirect(asset.url, 302);
  }
  return NextResponse.json({ error: "not_found" }, { status: 404 });
}
