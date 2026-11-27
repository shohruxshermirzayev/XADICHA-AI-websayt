import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { fallbackPlans, type PlanView } from "@/lib/content/plans";
import { isSupabaseConfigured, supabaseEnv } from "@/lib/supabase/config";

interface PlanRow {
  code: string;
  name: string;
  description: PlanView["description"];
  price_monthly: number | null;
  currency: string | null;
  availability: PlanView["availability"];
  features: PlanView["features"];
}

/** Tariflar: Supabase `plans` jadvalidan (anon o'qish, faqat faol) yoki standart tuzilma. */
export async function getPlans(): Promise<{ plans: PlanView[]; source: "database" | "default" }> {
  if (!isSupabaseConfigured()) return { plans: fallbackPlans, source: "default" };
  try {
    const { url, anonKey } = supabaseEnv();
    const supabase = createSupabaseClient(url, anonKey, {
      auth: { persistSession: false },
      global: { fetch: (input, init) => fetch(input, { ...init, next: { revalidate: 300, tags: ["plans"] } }) },
    });
    const { data, error } = await supabase
      .from("plans")
      .select("code, name, description, price_monthly, currency, availability, features")
      .eq("is_active", true)
      .order("sort_order");
    if (error || !data?.length) return { plans: fallbackPlans, source: "default" };
    return {
      plans: (data as PlanRow[]).map((p) => ({
        code: p.code,
        name: p.name,
        description: p.description,
        priceMonthly: p.price_monthly,
        currency: p.currency,
        availability: p.availability,
        features: Array.isArray(p.features) ? p.features : [],
      })),
      source: "database",
    };
  } catch {
    return { plans: fallbackPlans, source: "default" };
  }
}
