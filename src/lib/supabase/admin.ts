import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { isServiceRoleConfigured, supabaseEnv } from "./config";

/**
 * Service-role klienti — RLS'ni chetlab o'tadi. FAQAT serverda, faqat tekshirilgan
 * kirish ma'lumotlari bilan va kerakli joyda (anonim murojaat yozish, audit log) ishlatiladi.
 */
export function createAdminClient() {
  if (!isServiceRoleConfigured()) return null;
  return createSupabaseClient(supabaseEnv().url, process.env.SUPABASE_SERVICE_ROLE_KEY as string, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
