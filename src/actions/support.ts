"use server";

import { ticketSchema, looksLikeBot } from "@/lib/validation";
import { rateLimit } from "@/lib/rate-limit";
import { clientFingerprint } from "@/lib/request";
import { createAdminClient } from "@/lib/supabase/admin";
import { getSession } from "@/lib/auth";

export type TicketState =
  | { status: "idle" }
  | { status: "sent" }
  | { status: "invalid"; fields: string[] }
  | { status: "rate-limited" }
  | { status: "unavailable" }
  | { status: "error" };

export async function submitTicket(_prev: TicketState, form: FormData): Promise<TicketState> {
  // Botga sezdirmaslik uchun "yuborildi" deymiz, lekin hech narsa saqlamaymiz.
  if (looksLikeBot(form)) return { status: "sent" };

  const fp = await clientFingerprint();
  if (!rateLimit(`ticket:${fp}`, 5, 60 * 60 * 1000).allowed) return { status: "rate-limited" };

  const parsed = ticketSchema.safeParse({
    type: form.get("type"),
    name: form.get("name"),
    email: form.get("email"),
    subject: form.get("subject"),
    message: form.get("message"),
    platform: form.get("platform") ?? "",
    appVersion: form.get("appVersion") ?? "",
  });
  if (!parsed.success) {
    return { status: "invalid", fields: [...new Set(parsed.error.issues.map((i) => String(i.path[0])))] };
  }

  const admin = createAdminClient();
  if (!admin) return { status: "unavailable" };

  const session = await getSession();
  const t = parsed.data;
  const { error } = await admin.from("support_tickets").insert({
    user_id: session?.user.id ?? null,
    type: t.type,
    name: t.name,
    email: t.email,
    subject: t.subject,
    message: t.message,
    platform: t.platform || null,
    app_version: t.appVersion || null,
    ip_hash: fp,
  });
  if (error) {
    if (error.message.includes("rate_limit")) return { status: "rate-limited" };
    console.error("[support] insert failed:", error.code);
    return { status: "error" };
  }
  return { status: "sent" };
}
