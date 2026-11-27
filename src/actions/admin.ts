"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { getSession, isAdmin, isStaff, type Session } from "@/lib/auth";
import { RELEASES_TAG } from "@/lib/releases";
import type { SimpleState } from "@/actions/account";

async function audit(session: Session, action: string, target: string, details: Record<string, unknown> = {}) {
  await session.supabase.from("audit_logs").insert({ actor_id: session.user.id, action, target, details });
}

async function staff() {
  const s = await getSession();
  return s && isStaff(s.profile) ? s : null;
}
async function admin() {
  const s = await getSession();
  return s && isAdmin(s.profile) ? s : null;
}

export async function setUserRole(form: FormData) {
  const s = await admin();
  if (!s) return;
  const parsed = z.object({ userId: z.string().uuid(), role: z.enum(["user", "support", "admin"]) }).safeParse({
    userId: form.get("userId"),
    role: form.get("role"),
  });
  if (!parsed.success || parsed.data.userId === s.user.id) return; // o'zini pasaytira olmaydi
  const { error } = await s.supabase.from("profiles").update({ role: parsed.data.role }).eq("id", parsed.data.userId);
  if (!error) await audit(s, "user.role_changed", parsed.data.userId, { role: parsed.data.role });
  revalidatePath("/[locale]/admin/users", "page");
}

export async function setTicketStatus(form: FormData) {
  const s = await staff();
  if (!s) return;
  const parsed = z
    .object({ ticketId: z.string().uuid(), status: z.enum(["open", "in_progress", "resolved", "closed"]) })
    .safeParse({ ticketId: form.get("ticketId"), status: form.get("status") });
  if (!parsed.success) return;
  const { error } = await s.supabase.from("support_tickets").update({ status: parsed.data.status }).eq("id", parsed.data.ticketId);
  if (!error) await audit(s, "ticket.status_changed", parsed.data.ticketId, { status: parsed.data.status });
  revalidatePath("/[locale]/admin/tickets", "page");
}

export async function staffReply(_p: SimpleState, form: FormData): Promise<SimpleState> {
  const s = await staff();
  if (!s) return { status: "error" };
  const parsed = z
    .object({ ticketId: z.string().uuid(), message: z.string().trim().min(2).max(5000) })
    .safeParse({ ticketId: form.get("ticketId"), message: form.get("message") });
  if (!parsed.success) return { status: "error" };
  const { error } = await s.supabase
    .from("support_messages")
    .insert({ ticket_id: parsed.data.ticketId, author_id: s.user.id, body: parsed.data.message, is_staff: true });
  if (error) return { status: "error" };
  await audit(s, "ticket.replied", parsed.data.ticketId);
  revalidatePath("/[locale]/admin/tickets", "page");
  return { status: "ok" };
}

const planSchema = z.object({
  code: z.string().regex(/^[a-z0-9-]{2,32}$/),
  name: z.string().trim().min(1).max(60),
  descUz: z.string().trim().max(400),
  descRu: z.string().trim().max(400),
  descEn: z.string().trim().max(400),
  price: z.string().trim().regex(/^$|^\d{1,7}(\.\d{1,2})?$/),
  currency: z.string().trim().regex(/^$|^[A-Z]{3}$/),
  availability: z.enum(["available", "coming-soon"]),
  isActive: z.boolean(),
});

export async function updatePlan(_p: SimpleState, form: FormData): Promise<SimpleState> {
  const s = await admin();
  if (!s) return { status: "error" };
  const parsed = planSchema.safeParse({
    code: form.get("code"),
    name: form.get("name"),
    descUz: form.get("descUz") ?? "",
    descRu: form.get("descRu") ?? "",
    descEn: form.get("descEn") ?? "",
    price: form.get("price") ?? "",
    currency: form.get("currency") ?? "",
    availability: form.get("availability"),
    isActive: form.get("isActive") === "on",
  });
  if (!parsed.success) return { status: "error" };
  const p = parsed.data;
  const price = p.price === "" ? null : Number(p.price);
  // Narx bor bo'lsa valyuta majburiy (yolg'on narx ko'rsatilmasligi uchun)
  if (price !== null && price > 0 && !p.currency) return { status: "error" };
  const { error } = await s.supabase
    .from("plans")
    .update({
      name: p.name,
      description: { uz: p.descUz, ru: p.descRu, en: p.descEn },
      price_monthly: price,
      currency: p.currency || null,
      availability: p.availability,
      is_active: p.isActive,
    })
    .eq("code", p.code);
  if (error) return { status: "error" };
  await audit(s, "plan.updated", p.code, { price, currency: p.currency || null, availability: p.availability, is_active: p.isActive });
  revalidateTag("plans", { expire: 0 });
  revalidatePath("/[locale]/pricing", "page");
  return { status: "ok" };
}

export async function refreshReleaseCache(_p: SimpleState): Promise<SimpleState> {
  const s = await admin();
  if (!s) return { status: "error" };
  revalidateTag(RELEASES_TAG, { expire: 0 });
  revalidatePath("/[locale]/download", "page");
  revalidatePath("/[locale]/releases", "page");
  revalidatePath("/[locale]", "page");
  await audit(s, "releases.cache_refreshed", "github");
  return { status: "ok" };
}
