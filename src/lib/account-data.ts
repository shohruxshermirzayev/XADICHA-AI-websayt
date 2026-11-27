import "server-only";
import type { Session } from "@/lib/auth";

export async function countRows(session: Session, table: string): Promise<number> {
  const { count } = await session.supabase.from(table).select("id", { count: "exact", head: true }).eq("user_id", session.user.id);
  return count ?? 0;
}

export async function activeSubscription(session: Session) {
  const { data } = await session.supabase
    .from("subscriptions")
    .select("id, status, current_period_end, plans(code, name)")
    .eq("user_id", session.user.id)
    .in("status", ["active", "trialing", "past_due"])
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return data as null | { id: string; status: string; current_period_end: string | null; plans: { code: string; name: string } | null };
}
