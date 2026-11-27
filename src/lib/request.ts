import "server-only";
import { headers } from "next/headers";
import { createHash } from "node:crypto";

/** Mijoz IP manzilining tuzli xeshi — IP o'zi saqlanmaydi. */
export async function clientFingerprint(): Promise<string> {
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  const salt = process.env.REVALIDATE_SECRET || "xadicha";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}
