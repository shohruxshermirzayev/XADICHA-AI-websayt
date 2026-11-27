import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { safeNextPath } from "@/lib/safe-redirect";

/** Email tasdiqlash va parol tiklash havolalari (token_hash yoki PKCE code). */
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const next = safeNextPath(url.searchParams.get("next"), "/uz/account");
  const supabase = await createClient();
  if (!supabase) return NextResponse.redirect(new URL("/uz", url));

  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;

  let ok = false;
  if (code) ok = !(await supabase.auth.exchangeCodeForSession(code)).error;
  else if (tokenHash && type) ok = !(await supabase.auth.verifyOtp({ type, token_hash: tokenHash })).error;

  const locale = next.split("/")[1] ?? "uz";
  return NextResponse.redirect(new URL(ok ? next : `/${locale}/login?error=link`, url));
}
