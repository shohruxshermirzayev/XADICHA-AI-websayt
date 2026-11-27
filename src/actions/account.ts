"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { profileSchema, replySchema } from "@/lib/validation";
import { rateLimit } from "@/lib/rate-limit";

export type SimpleState = { status: "idle" | "ok" | "error" };

export async function updateProfile(_p: SimpleState, form: FormData): Promise<SimpleState> {
  const session = await getSession();
  if (!session) return { status: "error" };
  const parsed = profileSchema.safeParse({ fullName: form.get("fullName"), preferredLocale: form.get("preferredLocale") });
  if (!parsed.success) return { status: "error" };
  const { error } = await session.supabase
    .from("profiles")
    .update({ full_name: parsed.data.fullName, preferred_locale: parsed.data.preferredLocale })
    .eq("id", session.user.id);
  if (error) return { status: "error" };
  revalidatePath("/[locale]/account", "layout");
  return { status: "ok" };
}

export async function signOutOtherSessions(_p: SimpleState): Promise<SimpleState> {
  const session = await getSession();
  if (!session) return { status: "error" };
  const { error } = await session.supabase.auth.signOut({ scope: "others" });
  return { status: error ? "error" : "ok" };
}

export async function removeDevice(form: FormData) {
  const session = await getSession();
  if (!session) return;
  const id = z.string().uuid().safeParse(form.get("id"));
  if (!id.success) return;
  // RLS: foydalanuvchi faqat o'z qurilmasini o'chira oladi
  await session.supabase.from("registered_devices").delete().eq("id", id.data).eq("user_id", session.user.id);
  revalidatePath("/[locale]/account/devices", "page");
}

export async function replyToTicket(_p: SimpleState, form: FormData): Promise<SimpleState> {
  const session = await getSession();
  if (!session) return { status: "error" };
  if (!rateLimit(`reply:${session.user.id}`, 20, 60 * 60 * 1000).allowed) return { status: "error" };
  const parsed = replySchema.safeParse({ ticketId: form.get("ticketId"), message: form.get("message") });
  if (!parsed.success) return { status: "error" };
  const { error } = await session.supabase.from("support_messages").insert({
    ticket_id: parsed.data.ticketId,
    author_id: session.user.id,
    body: parsed.data.message,
    is_staff: false,
  });
  if (error) return { status: "error" };
  revalidatePath("/[locale]/account/support", "page");
  return { status: "ok" };
}
