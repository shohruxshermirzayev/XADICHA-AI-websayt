import { NextResponse } from "next/server";
import { isServiceRoleConfigured, isSupabaseConfigured } from "@/lib/supabase/config";

export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json({
    ok: true,
    supabase: isSupabaseConfigured(),
    serviceRole: isServiceRoleConfigured(),
    githubToken: Boolean(process.env.GITHUB_TOKEN),
    revalidateSecret: (process.env.REVALIDATE_SECRET ?? "").length >= 24,
  });
}
